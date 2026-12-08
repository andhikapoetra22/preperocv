import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Initialize Gemini SDK with named parameters
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper to clean HTML text
function cleanHtmlText(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Helper to generate content with fallback models to avoid quota issues
async function generateContentWithFallback(params: { contents: any; config?: any }) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;
  for (const model of models) {
    try {
      const config = { ...params.config };
      if (config.thinkingConfig && !model.startsWith("gemini-3")) {
        delete config.thinkingConfig;
      }
      return await ai.models.generateContent({
        model,
        contents: params.contents,
        config,
      });
    } catch (err: any) {
      console.warn(`Model ${model} failed, trying next:`, err.message || err);
      lastError = err;
    }
  }
  throw lastError || new Error("All AI models failed");
}

// 1. Scrape Job URL
app.post("/api/scrape-job", async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    // Add protocol if missing
    let targetUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      targetUrl = "https://" + url;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    let cleaned = cleanHtmlText(html);

    if (cleaned.length > 12000) {
      cleaned = cleaned.substring(0, 12000) + "... [truncated]";
    }

    res.json({ text: cleaned });
  } catch (err: any) {
    console.error("Scraping error:", err.message);
    res.status(500).json({ 
      error: "Could not fetch the URL directly. Many job sites block scraping. Please copy and paste the job description directly instead!" 
    });
  }
});

// 2. Analyze and Match CV against Job Description
app.post("/api/analyze-and-match", async (req, res) => {
  const { cv, jobDescription, customDirections } = req.body;
  if (!cv || !jobDescription) {
    return res.status(400).json({ error: "Both CV and job description are required" });
  }

  try {
    const prompt = `
You are an expert ATS (Applicant Tracking System) recruiter and career coach.
Analyze the following candidate CV and match it against the job description.

CV:
${JSON.stringify(cv, null, 2)}

Job Description:
${jobDescription}

${customDirections ? `CRITICAL USER DIRECTION & CUSTOM GOALS:
The user has specified these custom rules, directions, or constraints for this optimization. You MUST prioritize and strictly apply these:
"${customDirections}"
` : ""}

Perform the following tasks:
1. Evaluate the match score (0 to 100) based on skills, experience alignment, and formatting fit.
2. Identify keywords/skills present in both the CV and Job Description.
3. Identify crucial missing skills/keywords that would boost the ATS score.
4. Suggest specific improvements to align the CV content with the job description. Provide the original text (summaries, bullets), the proposed ATS-optimized text, the specific reasoning, and identify exactly where it is in the CV (e.g., summary, experience[0].bullets[1], projects[2].description[0], etc.).
5. Provide a summary of your general reasoning and advice.

Return the response in JSON format matching the schema exactly.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { 
              type: Type.INTEGER, 
              description: "A score from 0 to 100 representing CV alignment with the job description." 
            },
            matchingSkills: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }, 
              description: "Skills and keywords in common." 
            },
            missingSkills: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }, 
              description: "Important skills/keywords from the job description missing in the CV." 
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  originalText: { type: Type.STRING, description: "The original line or bullet point from the CV." },
                  suggestedText: { type: Type.STRING, description: "The ATS-optimized line or bullet point with relevant job keywords incorporated." },
                  reasoning: { type: Type.STRING, description: "Why this optimization aligns with the job requirements." },
                  section: { type: Type.STRING, description: "The CV section target (e.g. 'summary', 'experience[0]', 'projects[1]', etc.)" },
                  field: { type: Type.STRING, description: "The specific field index (e.g. 'summary', 'bullets[1]', 'description[0]', etc.)" }
                },
                required: ["originalText", "suggestedText", "reasoning", "section", "field"]
              }
            },
            reasoning: { 
              type: Type.STRING, 
              description: "Detailed ATS optimization reasoning and general career guidance." 
            }
          },
          required: ["matchScore", "matchingSkills", "missingSkills", "suggestions", "reasoning"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Analysis error:", err);
    res.status(500).json({ error: "AI analysis failed: " + err.message });
  }
});

// 3. Generate Tailored Cover Letter
app.post("/api/generate-cover-letter", async (req, res) => {
  const { cv, jobDescription, industry, customDirections } = req.body;
  if (!cv || !jobDescription) {
    return res.status(400).json({ error: "Both CV and job description are required" });
  }

  try {
    const prompt = `
You are a professional career coach and writer.
Generate a tailored, high-converting Cover Letter based on the candidate's CV, the target job description, and the designated industry: "${industry || 'General'}".

CV Details:
- Name: ${cv.personalData?.fullName}
- Title: ${cv.personalData?.jobTitle}
- Experience summary: ${cv.summary}
- Work experience: ${JSON.stringify(cv.experience)}
- Skills: ${JSON.stringify(cv.skills)}

Job Description:
${jobDescription}

${customDirections ? `CRITICAL USER DIRECTION & CUSTOM COVER LETTER GOALS:
The user has specified these specific requirements or story highlights for this cover letter. You MUST strictly incorporate and prioritize these preferences (such as career pivot details, personal stories, specific themes, length limitations, etc.):
"${customDirections}"
` : ""}

Instructions:
1. Write a professional, persuasive, and custom-tailored cover letter.
2. Align candidate's key accomplishments with the requirements in the job description.
3. Maintain an active, professional, and confident tone.
4. Structure:
   - Header with Date, placeholder for hiring manager name, and company name if present.
   - Salutation.
   - Attention-grabbing opening hook introducing the applicant and showing enthusiasm.
   - 2 body paragraphs highlighting matching skills, achievements, and technical projects.
   - Enthusiastic call-to-action closing paragraph.
   - Professional sign-off.
5. Provide a JSON response containing the generated cover letter markdown/text, tailored industry highlights, and writing tips.

Return the response in JSON format matching the schema.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coverLetterText: { type: Type.STRING, description: "The full text of the cover letter in standard spacing." },
            companyName: { type: Type.STRING, description: "The identified company name from the job description (or a polite placeholder)." },
            roleName: { type: Type.STRING, description: "The identified job role/title." },
            tips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tips on what to emphasize during submission." }
          },
          required: ["coverLetterText", "companyName", "roleName", "tips"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Cover letter error:", err);
    res.status(500).json({ error: "AI cover letter generation failed: " + err.message });
  }
});

// 4. Generate Freelancing Proposal (Upwork / Fiverr)
app.post("/api/generate-proposal", async (req, res) => {
  const { cv, projectDescription, platform, customDirections } = req.body;
  if (!cv || !projectDescription) {
    return res.status(400).json({ error: "Both CV and project description are required" });
  }

  const plat = platform || 'Upwork';

  try {
    const prompt = `
You are an expert freelancer on ${plat}. You write premium, high-response proposals that stand out and win projects.
Generate a tailored proposal for the project description below, utilizing the candidate's CV as proof of skills and qualifications.

Candidate CV Details:
- Name: ${cv.personalData?.fullName}
- Title: ${cv.personalData?.jobTitle}
- Summary: ${cv.summary}
- Top Skills: ${JSON.stringify(cv.skills)}
- Key Projects: ${JSON.stringify(cv.projects)}

Project Description:
${projectDescription}

${customDirections ? `CRITICAL USER DIRECTION & CUSTOM PROPOSAL GOALS:
The user has specified these specific constraints or highlights for this freelance proposal. You MUST strictly follow these (such as limiting character count, telling a specific career-transition story, highlighting particular projects/skills first, etc.):
"${customDirections}"
` : ""}

Instructions for ${plat} proposal:
1. Address the client's problem directly in the first 2 sentences. Show you understand their goals.
2. Detail how the freelancer's specific skills and projects solve their exact problem. Refer to specific technical keywords.
3. For Upwork: Include a polite, direct introduction, professional highlights, and a call-to-action to hop on a call or chat. Keep it concise (300-400 words) — clients hate long-winded generic copy.
4. For Fiverr: Frame it as a personalized Gig response or custom offer pitch emphasizing immediate delivery and specific milestones.
5. Suggest 2-3 custom screening questions or clarifying questions to show competence and spark a conversation.

Return the response in JSON format matching the schema.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            proposalText: { type: Type.STRING, description: "The complete tailored proposal text ready for submission." },
            hook: { type: Type.STRING, description: "A summary of the highly engaging hook used to capture immediate attention." },
            questions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Competent, clarifying questions to ask the client to spark engagement." },
            strategyTips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Platform-specific bidding or offer strategy tips." }
          },
          required: ["proposalText", "hook", "questions", "strategyTips"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Proposal generation error:", err);
    res.status(500).json({ error: "AI proposal generation failed: " + err.message });
  }
});

// 5. Generate Mock Interview Questions
app.post("/api/generate-questions", async (req, res) => {
  const { jobDescription, cv } = req.body;
  if (!jobDescription) {
    return res.status(400).json({ error: "Job description is required to generate interview questions" });
  }

  try {
    const prompt = `
You are an expert HR Interviewer and technical hiring manager.
Based on the job description below and the candidate's CV, generate exactly 5 highly relevant, premium mock interview questions.
Ensure the questions cover:
1. Technical/Core Skills from the job requirements.
2. Behavioral/Situational Questions (e.g. STAR method) tailored to the candidate's background.
3. Industry-specific challenges.

Candidate CV (for context):
${JSON.stringify(cv, null, 2)}

Job Description:
${jobDescription}

Provide a concise, high-impact best practice tip for each question (under 25 words) advising the user on how they should approach the answer.

Return the response in JSON format matching the schema.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique string id (e.g., 'q1', 'q2')." },
                  question: { type: Type.STRING, description: "The mock interview question." },
                  bestPracticeTip: { type: Type.STRING, description: "Career coach tips on how to structure a stellar answer." }
                },
                required: ["id", "question", "bestPracticeTip"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Question generation error:", err);
    res.status(500).json({ error: "AI interview question generation failed: " + err.message });
  }
});

// 6. Evaluate Interview Answer and Give Feedback
app.post("/api/evaluate-answer", async (req, res) => {
  const { question, answer, cv } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: "Both question and answer are required" });
  }

  try {
    const prompt = `
You are an elite corporate Recruiter and Interview Coach.
Thoroughly evaluate the candidate's answer to the mock interview question below.

Candidate CV Context:
${JSON.stringify(cv || {}, null, 2)}

Interview Question:
"${question}"

Candidate's Answer:
"${answer}"

Evaluate and score the answer (0 to 100).
CRITICAL FOR PRESENTATION AND EFFECTIVE COACHING: 
- Structure the feedback professionally, using clear bold labels: **Strengths:** (what they did well, in 1-2 detailed sentences), **Areas to Improve:** (specific issues or gaps, in 1-2 detailed sentences), and **Actionable Suggestion:** (a proper, concrete suggestion on how to restructure, rephrase, or enhance their answer, about 2-3 detailed sentences).
- Keep the overall feedback concise but complete, actionable, and professional (around 120-180 words). Do not use complex tables or blockquotes.
- Provide a high-quality, comprehensive yet direct **Sample Answer** that demonstrates the ideal response structure (e.g., STAR method) tailored to the candidate's CV details where possible (around 100-150 words).
- Avoid fluff to maintain optimized generation speed, but ensure the depth of the feedback is highly valuable and provides a clear path to improvement.

Return the response in JSON format matching the schema.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW
        },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score out of 100 on the answer quality." },
            feedback: { type: Type.STRING, description: "Detailed, constructive feedback outlining Strengths, Areas to Improve, and Actionable Suggestions, around 120-180 words." },
            sampleAnswer: { type: Type.STRING, description: "A comprehensive, stellar STAR-method model answer tailored to the candidate background, around 100-150 words." }
          },
          required: ["score", "feedback", "sampleAnswer"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Evaluation error:", err);
    res.status(500).json({ error: "AI interview evaluation failed: " + err.message });
  }
});

// Endpoint to generate full-session interview summary & coaching review
app.post("/api/generate-interview-summary", async (req, res) => {
  const { history, jobDescription, cv } = req.body;
  if (!history || !Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: "Interview history is required" });
  }

  try {
    const prompt = `
You are Prepero, an elite Interview Coach and professional Recruiting Director.
Provide a high-fidelity overall performance summary of the candidate's mock interview based on the history of questions, answers, scores, and feedback.

Job Description Context:
${jobDescription || "Not provided"}

Candidate CV Context:
${JSON.stringify(cv, null, 2)}

Interview History (Questions, Answers, Scores, and Feedbacks):
${JSON.stringify(history, null, 2)}

Provide a comprehensive review:
1. overallScore: An aggregate or overall score out of 100 based on their performance across all questions.
2. overallFeedback: A high-level, motivating and critical professional assessment of their communication, relevance, technical depth, and STAR structure.
3. strengths: A list of 2-3 specific things the candidate did extremely well (referencing their answers or CV).
4. areasToImprove: A list of 2-3 specific development areas/weaknesses with actionable advice on how to improve.
5. nextSteps: A list of 2 concrete recommended actions they should take next before the real interview.

Return the response in JSON format matching the schema.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: "Aggregate score out of 100." },
            overallFeedback: { type: Type.STRING, description: "Detailed summary evaluation of the overall interview performance." },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 2-3 specific strengths." },
            areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 2-3 actionable areas to improve." },
            nextSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of recommended next steps." }
          },
          required: ["overallScore", "overallFeedback", "strengths", "areasToImprove", "nextSteps"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Generate summary error:", err);
    res.status(500).json({ error: "Failed to generate interview summary: " + err.message });
  }
});

// 7. Parse uploaded CV/Resume (PDF, text, image) into standard CV JSON
app.post("/api/parse-cv", async (req, res) => {
  const { text, fileData, mimeType } = req.body;
  if (!text && !fileData) {
    return res.status(400).json({ error: "Either text or file data is required" });
  }

  try {
    let contents: any;
    const prompt = `
You are an expert ATS recruiter and professional resume parser.
Your task is to analyze the provided CV/Resume content and extract its details into our structured schema format.
If parsing a PDF or image, pay close attention to structural flow, dates, titles, bullet points, and skills.
Ensure the output matches the required schema exactly.

IMPORTANT formatting instructions:
- generate reasonable, short, unique IDs for items in arrays (e.g. "exp-1", "exp-2", "edu-1", "skill-1", "proj-1").
- split work experience achievements into separate bullet points inside "bullets" array.
- split project descriptions into separate sentences/bullet points inside "description" array.
- group skills into logical categories (e.g. "Programming Languages", "Tools & Technologies") with "id", "category" name and "items" as array of strings.
- dates should be extracted as they are (e.g., "Oct 2021", "Present" or "2023"). If current is true, endDate can be "Present" or empty.
`;

    if (fileData && mimeType) {
      contents = {
        parts: [
          {
            inlineData: {
              data: fileData,
              mimeType: mimeType
            }
          },
          { text: prompt }
        ]
      };
    } else {
      contents = `${prompt}\n\nCandidate Resume Data:\n${text}`;
    }

    const response = await generateContentWithFallback({
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personalData: {
              type: Type.OBJECT,
              properties: {
                fullName: { type: Type.STRING },
                jobTitle: { type: Type.STRING },
                email: { type: Type.STRING },
                phone: { type: Type.STRING },
                location: { type: Type.STRING },
                website: { type: Type.STRING },
                linkedin: { type: Type.STRING },
                github: { type: Type.STRING }
              },
              required: ["fullName", "jobTitle", "email", "phone"]
            },
            summary: { type: Type.STRING },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  location: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  current: { type: Type.BOOLEAN },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "role", "company", "startDate", "endDate", "current", "bullets"]
              }
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  school: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  location: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  current: { type: Type.BOOLEAN },
                  gpaOrDetails: { type: Type.STRING }
                },
                required: ["id", "school", "degree", "startDate", "endDate", "current"]
              }
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  category: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "category", "items"]
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  role: { type: Type.STRING },
                  technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.ARRAY, items: { type: Type.STRING } },
                  url: { type: Type.STRING }
                },
                required: ["id", "title", "technologies", "description"]
              }
            },
            certifications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  issuer: { type: Type.STRING },
                  date: { type: Type.STRING }
                },
                required: ["id", "name"]
              }
            },
            languages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  proficiency: { type: Type.STRING }
                },
                required: ["id", "name"]
              }
            }
          },
          required: ["personalData", "summary", "experience", "education", "skills"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Prepero");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Parse CV error:", err);
    res.status(500).json({ error: "Failed to parse CV: " + err.message });
  }
});

// 8. General ATS Audit with Work Experience specific recommendations
app.post("/api/evaluate-ats", async (req, res) => {
  const { cv } = req.body;
  if (!cv) {
    return res.status(400).json({ error: "CV data is required" });
  }

  try {
    const prompt = `
You are an expert ATS (Applicant Tracking System) Auditor.
Audit the following candidate CV for ATS-friendliness:
${JSON.stringify(cv, null, 2)}

Provide an objective evaluation. In particular:
1. Provide an overall ATS score (0 to 100).
2. Evaluate their Work Experiences section specifically (assign a Work Experience sub-score 0-100). Give concrete recommendations on how to improve specific experience bullet points. For each recommendation, identify the target role, the exact original bullet point being referenced, and provide the improved rewrite with quantitative impact/strong verbs.
3. Give other general layout or sectional recommendations.

Return the response in JSON format matching the schema exactly.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            atsScore: { type: Type.INTEGER, description: "Overall ATS friendliness score from 0 to 100." },
            experienceScore: { type: Type.INTEGER, description: "Specific score for Work Experience section from 0 to 100." },
            generalFeedback: { type: Type.STRING, description: "Overall assessment of the CV's ATS compatibility." },
            workExperienceRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  targetRole: { type: Type.STRING, description: "The job role title and company name this recommendation is for (e.g., 'Software Engineer at Acme Corp')." },
                  originalBullet: { type: Type.STRING, description: "The specific bullet point or sentence from their CV experience that needs improvement." },
                  recommendation: { type: Type.STRING, description: "The recommendation and a concrete suggested rewrite of the bullet point with high impact verbs and metrics." }
                },
                required: ["targetRole", "originalBullet", "recommendation"]
              },
              description: "Specific, actionable improvement points for work experience bullets."
            },
            otherSectionRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING, description: "Name of the section (e.g., 'Summary', 'Skills', 'Projects')" },
                  suggestion: { type: Type.STRING, description: "What can be improved in this section." }
                },
                required: ["section", "suggestion"]
              }
            }
          },
          required: ["atsScore", "experienceScore", "generalFeedback", "workExperienceRecommendations", "otherSectionRecommendations"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("ATS Audit error:", err);
    res.status(500).json({ error: "ATS Audit failed: " + err.message });
  }
});

// 9. Generate Professional Summary from Work Experience
app.post("/api/generate-summary", async (req, res) => {
  const { experiences, jobTitle } = req.body;
  if (!experiences || !Array.isArray(experiences) || experiences.length === 0) {
    return res.status(400).json({ error: "Work experience is required. Please fill in your Work Experience section first." });
  }

  try {
    const prompt = `
You are an expert executive resume writer and ATS optimization specialist.
Your task is to generate a powerful, professional summary statement (3-4 sentences, approximately 300-350 characters) based on the candidate's work experiences and achievements:
${JSON.stringify(experiences, null, 2)}
${jobTitle ? `Target Job Title: ${jobTitle}` : ""}

Ensure the summary:
- Is written in standard active professional third-person voice (no "I", "my", "we", "me").
- Highlights key technical/functional skills and quantifiable results, metrics, or achievements from their work history.
- Flows as a single cohesive, high-impact paragraph.
- Avoids generic cliches or buzzwords (e.g. "passionate go-getter"). Focus on solid value.

Return ONLY the plain text of the generated summary statement. Do not wrap in markdown or add explanations.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
    });

    const resultText = response.text?.trim() || "";
    if (!resultText) {
      throw new Error("Received empty response from Prepero");
    }

    res.json({ summary: resultText });
  } catch (err: any) {
    console.error("Generate summary error:", err);
    res.status(500).json({ error: "Failed to generate summary: " + err.message });
  }
});

// 10. Apply ATS recommendation with AI
app.post("/api/apply-ats-recommendation", async (req, res) => {
  const { cv, recommendation } = req.body;
  if (!cv || !recommendation) {
    return res.status(400).json({ error: "CV and recommendation are required" });
  }

  try {
    const prompt = `
You are an expert resume optimizer and professional copywriter.
We have a candidate's CV/Resume:
${JSON.stringify(cv, null, 2)}

We received the following ATS audit recommendation:
"${recommendation}"

Your task is to analyze the CV and apply this specific recommendation to the CV content.
Only modify the elements of the CV that are relevant to this recommendation (for example: rephrasing work experience bullet points to be stronger, adding metrics, rewriting summary, or restructuring a section). Keep everything else exactly the same.
Ensure the resulting CV remains strictly truthful to the original, but optimized to satisfy the recommendation's intent.

Return the updated CV object in JSON format matching our schema exactly. Keep all existing fields and structure intact.
`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personalData: {
              type: Type.OBJECT,
              properties: {
                fullName: { type: Type.STRING },
                jobTitle: { type: Type.STRING },
                email: { type: Type.STRING },
                phone: { type: Type.STRING },
                location: { type: Type.STRING },
                website: { type: Type.STRING },
                linkedin: { type: Type.STRING },
                github: { type: Type.STRING }
              },
              required: ["fullName", "jobTitle", "email", "phone"]
            },
            summary: { type: Type.STRING },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  location: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  current: { type: Type.BOOLEAN },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "role", "company", "startDate", "endDate", "current", "bullets"]
              }
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  school: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  location: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  current: { type: Type.BOOLEAN },
                  gpaOrDetails: { type: Type.STRING }
                },
                required: ["id", "school", "degree", "startDate", "endDate", "current"]
              }
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  category: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "category", "items"]
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  role: { type: Type.STRING },
                  technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.ARRAY, items: { type: Type.STRING } },
                  url: { type: Type.STRING }
                },
                required: ["id", "title", "technologies", "description"]
              }
            },
            certifications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  issuer: { type: Type.STRING },
                  date: { type: Type.STRING }
                },
                required: ["id", "name"]
              }
            },
            languages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  proficiency: { type: Type.STRING }
                },
                required: ["id", "name"]
              }
            }
          },
          required: ["personalData", "summary", "experience", "education", "skills"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model");
    }

    res.json(JSON.parse(resultText));
  } catch (err: any) {
    console.error("Apply recommendation error:", err);
    res.status(500).json({ error: "Failed to apply recommendation: " + err.message });
  }
});

// Supabase OAuth callback route
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const code = req.query.code as string;
  if (!code) {
    return res.send(`
      <html>
        <head><title>Authentication Failed</title></head>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #f8fafc; color: #334155;">
          <div style="background-color: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); text-align: center; max-width: 400px;">
            <h1 style="color: #ef4444; font-size: 1.5rem; margin-bottom: 1rem;">Authentication Failed</h1>
            <p>No authorization code was provided by Google. This window will close automatically.</p>
          </div>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'SUPABASE_OAUTH_ERROR', error: 'No code provided' }, '*');
              setTimeout(() => window.close(), 3000);
            } else {
              setTimeout(() => { window.location.href = '/'; }, 3000);
            }
          </script>
        </body>
      </html>
    `);
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return res.send(`
      <html>
        <head><title>Configuration Missing</title></head>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #f8fafc; color: #334155;">
          <div style="background-color: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); text-align: center; max-width: 400px;">
            <h1 style="color: #ea580c; font-size: 1.5rem; margin-bottom: 1rem;">Setup Required</h1>
            <p>Supabase credentials are not configured on the server yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first. This window will close automatically.</p>
          </div>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'SUPABASE_OAUTH_ERROR', error: 'Supabase credentials not configured on server' }, '*');
              setTimeout(() => window.close(), 5000);
            } else {
              setTimeout(() => { window.location.href = '/'; }, 5000);
            }
          </script>
        </body>
      </html>
    `);
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false
      }
    });

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.session) {
      throw error || new Error("Failed to exchange code for session");
    }

    res.send(`
      <html>
        <head><title>Authentication Successful</title></head>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #f8fafc; color: #334155;">
          <div style="background-color: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); text-align: center; max-width: 400px;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🎉</div>
            <h1 style="color: #10b981; font-size: 1.5rem; margin-bottom: 1rem;">Login Successful!</h1>
            <p>You have logged in successfully with Google. This window will close automatically and redirect your workspace.</p>
          </div>
          <script>
            // 1. Post message to window opener (works if opener is accessible)
            if (window.opener) {
              try {
                window.opener.postMessage({ 
                  type: 'SUPABASE_OAUTH_SUCCESS', 
                  session: ${JSON.stringify(data.session)} 
                }, '*');
              } catch (e) {
                console.error("postMessage to opener failed:", e);
              }
            }

            // 2. Broadcast via BroadcastChannel (works beautifully on same origin across windows/tabs)
            try {
              const bc = new BroadcastChannel('supabase_oauth_channel');
              bc.postMessage({ 
                type: 'SUPABASE_OAUTH_SUCCESS', 
                session: ${JSON.stringify(data.session)} 
              });
              bc.close();
            } catch (e) {
              console.error("BroadcastChannel message failed:", e);
            }

            // 3. Set standard localStorage item (fires storage event in opener/other same-origin tabs)
            try {
              localStorage.setItem('supabase_oauth_session', JSON.stringify(${JSON.stringify(data.session)}));
            } catch (e) {
              console.error("localStorage setItem failed:", e);
            }

            // Always attempt to close the popup window after a tiny delay
            setTimeout(() => {
              window.close();
            }, 500);
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error("Supabase OAuth code exchange error:", err);
    res.send(`
      <html>
        <head><title>Authentication Error</title></head>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #f8fafc; color: #334155;">
          <div style="background-color: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); text-align: center; max-width: 400px;">
            <h1 style="color: #ef4444; font-size: 1.5rem; margin-bottom: 1rem;">Authentication Error</h1>
            <p>${err.message || 'Unknown error occurred'}. This window will close automatically.</p>
          </div>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'SUPABASE_OAUTH_ERROR', error: ${JSON.stringify(err.message || 'Unknown error')} }, '*');
              setTimeout(() => window.close(), 4000);
            } else {
              setTimeout(() => { window.location.href = '/'; }, 4000);
            }
          </script>
        </body>
      </html>
    `);
  }
});

// Serve frontend build static files and setup Vite in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
