import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { CV, MockQuestion, InterviewFeedback } from "../types";
import { 
  Sparkles, Mic, MicOff, MessageSquare, RefreshCw, Send, CheckCircle, 
  HelpCircle, ChevronRight, Play, AlertCircle, Award, AwardIcon, Star 
} from "lucide-react";

interface InterviewHistoryItem {
  question: string;
  answer: string;
  score: number;
  feedback: string;
  sampleAnswer: string;
}

const LOADING_STAGES = [
  "Analyzing CV background & qualifications...",
  "Scanning job description for critical keywords...",
  "Generating targeted technical & behavioral scenarios...",
  "Formatting interview rubrics and ATS benchmarks...",
  "Finalizing tailored career-coach answer tips..."
];

const COACHING_TIPS = [
  "Use the STAR method (Situation, Task, Action, Result) to structure behavioral answers.",
  "Quantify your achievements! Phrases like 'managed a team of 4' or 'saved 12 hours/week' are highly rated.",
  "Be concise. Spoken answers should ideally run between 1 to 2 minutes long.",
  "Speak clearly and articulate your technical choices to help real-time transcriptions.",
  "Tailor your response to the exact keywords found in the job requirements to optimize ATS alignment."
];

interface InterviewPrepProps {
  cv: CV;
  defaultJobDescription?: string;
}

export default function InterviewPrep({ cv, defaultJobDescription = "" }: InterviewPrepProps) {
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [evalError, setEvalError] = useState("");
  const [inputMode, setInputMode] = useState<"text" | "speak">("text");
  const [loadingStage, setLoadingStage] = useState(0);
  const [coachingTip, setCoachingTip] = useState(0);
  
  // Custom states for overall summary & toggling
  const [showSummary, setShowSummary] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [showCoachTip, setShowCoachTip] = useState(true);
  const [history, setHistory] = useState<InterviewHistoryItem[]>([]);
  const [expandedHistIdx, setExpandedHistIdx] = useState<number | null>(null);
  const [overallSummary, setOverallSummary] = useState<{
    overallScore: number;
    overallFeedback: string;
    strengths: string[];
    areasToImprove: string[];
    nextSteps: string[];
  } | null>(null);
  
  // Audio state
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState("");
  
  const recognitionRef = useRef<any>(null);
  const initialAnswerRef = useRef("");

  useEffect(() => {
    let stageInterval: any;
    let tipInterval: any;
    if (generating) {
      setLoadingStage(0);
      setCoachingTip(0);
      stageInterval = setInterval(() => {
        setLoadingStage((prev) => (prev + 1) % LOADING_STAGES.length);
      }, 1500);
      tipInterval = setInterval(() => {
        setCoachingTip((prev) => (prev + 1) % COACHING_TIPS.length);
      }, 3500);
    }
    return () => {
      clearInterval(stageInterval);
      clearInterval(tipInterval);
    };
  }, [generating]);

  useEffect(() => {
    // Sync default job description if it changes
    if (defaultJobDescription) {
      setJobDescription(defaultJobDescription);
    }
  }, [defaultJobDescription]);

  // Handle Speech Recognition setup
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError("Speech recognition is not supported in this browser. Please use Google Chrome, Safari, or Microsoft Edge, or type your answer instead!");
      return;
    }

    initialAnswerRef.current = userAnswer;
    setSpeechError("");
    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsRecording(true);
      };

      rec.onresult = (event: any) => {
        if (!event || !event.results) return;
        let sessionTranscript = "";

        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i] && event.results[i][0]) {
            sessionTranscript += event.results[i][0].transcript || "";
          }
        }

        const base = initialAnswerRef.current;
        const joined = base ? base.trim() + " " + sessionTranscript.trim() : sessionTranscript.trim();
        setUserAnswer(joined);
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error", event);
        if (!event || !event.error) return;
        
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        
        let friendlyMessage = "";
        if (event.error === 'not-allowed') {
          friendlyMessage = "Microphone access is blocked or restricted. Because the app is running inside a preview iframe, browsers block microphone access by default. Please click the 'Open in new tab' button at the top-right of this preview to grant permissions, or switch to 'Type Answer' mode!";
        } else if (event.error === 'service-not-allowed') {
          friendlyMessage = "Speech recognition service is not allowed in this preview frame. Please click the 'Open in new tab' button at the top-right of this preview, or switch to 'Type Answer' mode to type your response.";
        } else if (event.error === 'network') {
          friendlyMessage = "Network communication failed during speech recognition. Please check your internet connection or use 'Type Answer' mode.";
        } else if (event.error === 'audio-capture') {
          friendlyMessage = "No microphone found or audio capture failed. Please make sure your microphone is connected, turned on, and not in use by another application.";
        } else {
          friendlyMessage = `Speech recognition error (${event.error}). If you are running the app inside the preview frame, please open the app in a new tab using the button at the top-right to allow microphone access, or switch to 'Type Answer' mode!`;
        }
        
        setSpeechError(friendlyMessage);
        stopSpeechRecognition();
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err: any) {
      setSpeechError("Could not start microphone: " + err.message);
      setIsRecording(false);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopSpeechRecognition();
    } else {
      startSpeechRecognition();
    }
  };

  // Generate mock questions
  const handleGenerateQuestions = async () => {
    if (!jobDescription) return;
    setGenerating(true);
    setQuestions([]);
    setFeedback(null);
    setEvalError("");
    setCurrentQuestionIndex(0);
    setUserAnswer("");
    setHistory([]);
    setShowSummary(false);
    setOverallSummary(null);
    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, cv })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate interview questions");
      }
      setQuestions(data.questions || []);
    } catch (err: any) {
      console.error(err);
      setEvalError(err.message || "Failed to generate interview questions. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  // Submit answer for AI grading feedback
  const handleSubmitAnswer = async () => {
    if (!userAnswer || questions.length === 0) return;
    setEvaluating(true);
    setFeedback(null);
    setEvalError("");
    stopSpeechRecognition();
    try {
      const currentQ = questions[currentQuestionIndex].question;
      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: currentQ, answer: userAnswer, cv })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze answer");
      }
      setFeedback(data);
      
      // Save item to history
      setHistory(prev => {
        const nextHist = [...prev];
        nextHist[currentQuestionIndex] = {
          question: currentQ,
          answer: userAnswer,
          score: data.score,
          feedback: data.feedback,
          sampleAnswer: data.sampleAnswer
        };
        return nextHist;
      });
    } catch (err: any) {
      console.error(err);
      setEvalError(err.message || "Failed to evaluate answer. Please check your connection and try again.");
    } finally {
      setEvaluating(false);
    }
  };

  // Compile overall mock session results
  const handleViewOverallSummary = async () => {
    const currentQ = questions[currentQuestionIndex].question;
    let updatedHistory = [...history];
    
    // Safety check: ensure current question is included in history if evaluated
    const existingIndex = history.findIndex((h, idx) => idx === currentQuestionIndex);
    if (feedback && existingIndex === -1) {
      const item = {
        question: currentQ,
        answer: userAnswer,
        score: feedback.score,
        feedback: feedback.feedback,
        sampleAnswer: feedback.sampleAnswer
      };
      updatedHistory[currentQuestionIndex] = item;
      setHistory(updatedHistory);
    }
    
    if (updatedHistory.length === 0) return;

    setGeneratingSummary(true);
    setShowSummary(true);
    setOverallSummary(null);
    setEvalError("");

    try {
      const res = await fetch("/api/generate-interview-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: updatedHistory, jobDescription, cv })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate summary");
      }
      setOverallSummary(data);
    } catch (err: any) {
      console.error(err);
      setEvalError(err.message || "Failed to generate overall session summary.");
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer("");
      setFeedback(null);
      setEvalError("");
      setSpeechError("");
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-700 bg-emerald-50 border-emerald-200";
    if (score >= 55) return "text-amber-700 bg-amber-50 border-amber-200";
    return "text-rose-700 bg-rose-50 border-rose-200";
  };

  const renderMarkdown = (text: string, styledContainer = true) => {
    return (
      <div className={styledContainer ? "text-xs text-zinc-600 leading-relaxed bg-zinc-50/70 p-4 rounded-xl border border-brand-mist space-y-2" : "text-xs text-zinc-600 leading-relaxed space-y-2"}>
        <ReactMarkdown
          components={{
            strong: ({node, ...props}) => <strong className="font-bold text-gray-950" {...props} />,
            p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
            li: ({node, ...props}) => <li className="mb-0.5" {...props} />,
            h1: ({node, ...props}) => <h1 className="text-sm font-bold text-gray-900 mt-3 mb-1" {...props} />,
            h2: ({node, ...props}) => <h2 className="text-xs font-bold text-gray-900 mt-2.5 mb-1" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-xs font-bold text-gray-900 mt-2 mb-0.5" {...props} />,
          }}
        >
          {text}
        </ReactMarkdown>
      </div>
    );
  };

  const activeQuestion = questions[currentQuestionIndex];

  return (
    <div className="space-y-6">
      {/* SaaS Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-brand-mist">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-semibold text-brand-navy tracking-[-0.02em]">
            Mock Interview Simulator
          </h2>
          <p className="text-xs text-zinc-500">
            Practice role-specific behavioral and technical questions via voice or text with instant coaching feedback.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-brand-mist rounded-lg text-xs self-start sm:self-auto shrink-0">
          <Mic className="w-3.5 h-3.5 text-brand-ocean" />
          <span className="text-zinc-500">Profile:</span>
          <span className="font-semibold text-brand-navy truncate max-w-[180px]">{cv.name || "Untitled CV"}</span>
        </div>
      </div>

      {questions.length === 0 ? (
        generating ? (
          /* High Fidelity Recruiting Loader Screen */
          <div className="bg-white border border-gray-100 p-8 rounded-xl shadow-xs max-w-2xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="relative flex justify-center py-4">
              {/* Outer pulsing light */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-zinc-50 rounded-full animate-ping opacity-60" />
              </div>
              {/* Inner rotating ring */}
              <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-zinc-200 border-t-black animate-spin" />
              {/* Center icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-brand-navy " />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-base font-bold text-gray-900">
                Generating Custom Interview Panel...
              </h4>
              <div className="flex justify-center items-center gap-2 text-brand-navy font-medium text-xs h-5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{LOADING_STAGES[loadingStage]}</span>
              </div>
            </div>

            {/* Static Progress Indicator */}
            <div className="w-full max-w-md mx-auto bg-gray-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-brand-navy h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((loadingStage + 1) / LOADING_STAGES.length) * 100}%` }}
              />
            </div>

            {/* Educational / Career Coach Tip Carousel */}
            <div className="max-w-md mx-auto bg-slate-50/70 border border-slate-200/50 rounded-xl p-5 text-left space-y-2 relative overflow-hidden min-h-[92px]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-brand-navy uppercase tracking-wider">
                <Star className="w-3.5 h-3.5 fill-zinc-100" />
                <span>Career Coach Pro-Tip</span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed font-medium transition-all duration-500">
                "{COACHING_TIPS[coachingTip]}"
              </p>
            </div>
            
            <p className="text-[10px] text-gray-400">
              This process typically takes less than 10 seconds. Your AI assistant is mapping 5 premium technical & situational interview questions specifically tailored to your CV's professional highlights.
            </p>
          </div>
        ) : (
          /* Configuration Stage */
          <div className="bg-white border border-brand-mist p-6 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5 max-w-2xl">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700">
                Target Job Posting Description
              </label>
              <p className="text-[11px] text-zinc-400">Questions are tailored to match these requirements and your active CV.</p>
              <textarea
                rows={8}
                placeholder="Paste the target job requirements or responsibilities here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
              />
            </div>

            {evalError && (
              <div className="bg-rose-50 border border-rose-200/70 p-3.5 rounded-xl flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold text-rose-900">Generation Failed</h4>
                  <p className="text-xs text-rose-700 leading-relaxed">{evalError}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerateQuestions}
              disabled={generating || !jobDescription}
              className="bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white font-medium py-2.5 px-5 rounded-xl text-[13px] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>Begin Mock Interview</span>
            </button>
          </div>
        )
      ) : showSummary ? (
        /* Overall Summary View */
        <div className="space-y-8 animate-in fade-in duration-300">
          {generatingSummary || !overallSummary ? (
            /* High Fidelity Generating Summary Screen */
            <div className="bg-white border border-gray-100 p-8 rounded-xl shadow-xs max-w-2xl text-center space-y-6">
              <div className="relative flex justify-center py-4">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 bg-zinc-50 rounded-full animate-ping opacity-60" />
                </div>
                <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-zinc-200 border-t-black animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-brand-navy " />
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="text-base font-bold text-gray-900">Compiling Overall Interview Report...</h4>
                <p className="text-xs text-gray-500">Prepero is scanning all five submitted answers, evaluating communication structures, and designing personalized coach instructions...</p>
              </div>
            </div>
          ) : (
            /* Main Report Card */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Overall Stats and Coach review */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-gray-100 p-6 rounded-xl shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-gray-100">
                    {/* Visual Score Ring */}
                    <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="56" cy="56" r="48" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                        <circle 
                          cx="56" 
                          cy="56" 
                          r="48" 
                          stroke="#3390bc" 
                          strokeWidth="8" 
                          fill="transparent" 
                          strokeDasharray={String(2 * Math.PI * 48)}
                          strokeDashoffset={String(2 * Math.PI * 48 * (1 - overallSummary.overallScore / 100))}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black text-slate-900">{overallSummary.overallScore}</span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Overall Score</span>
                      </div>
                    </div>
                    <div className="text-center sm:text-left space-y-1">
                      <h4 className="text-lg font-bold text-gray-900">Mock Interview Summary Report</h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Prepero has finalized your behavioral and technical evaluation. Here is your executive coaching summary designed to maximize alignment for your upcoming real-world interview.
                      </p>
                    </div>
                  </div>

                  {/* Summary Text block */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Executive Feedback</h5>
                    {renderMarkdown(overallSummary.overallFeedback, true)}
                  </div>

                  {/* Strengths & Weaknesses list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 bg-zinc-50 border border-zinc-200 p-4 rounded-xl">
                      <h5 className="text-xs font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-brand-navy" />
                        <span>Key Strengths</span>
                      </h5>
                      <ul className="space-y-1.5 text-xs text-brand-navy">
                        {overallSummary.strengths.map((str, idx) => (
                          <li key={idx} className="flex gap-1.5">
                            <span className="text-brand-navy font-bold shrink-0">•</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2 bg-zinc-50 border border-zinc-200 p-4 rounded-xl">
                      <h5 className="text-xs font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-brand-navy" />
                        <span>Areas to Improve</span>
                      </h5>
                      <ul className="space-y-1.5 text-xs text-brand-navy">
                        {overallSummary.areasToImprove.map((area, idx) => (
                          <li key={idx} className="flex gap-1.5">
                            <span className="text-brand-navy font-bold shrink-0">•</span>
                            <span>{area}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Next steps list */}
                  <div className="space-y-3 bg-zinc-50 border border-zinc-200 p-4 rounded-xl">
                    <h5 className="text-xs font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-brand-navy" />
                      <span>Recommended Action Items</span>
                    </h5>
                    <ol className="space-y-2 text-xs text-brand-navy">
                      {overallSummary.nextSteps.map((step, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="bg-brand-navy text-white w-4.5 h-4.5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">{idx + 1}</span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() => {
                        setQuestions([]);
                        setFeedback(null);
                        setUserAnswer("");
                        setShowSummary(false);
                        setOverallSummary(null);
                        setHistory([]);
                      }}
                      className="bg-brand-navy hover:bg-brand-navy text-white font-bold py-2 px-5 rounded-xl text-xs transition cursor-pointer shadow-xs"
                    >
                      Start a New Interview Session
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive Questions Breakdown Accordion */}
              <div className="lg:col-span-5 space-y-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Session Answers Breakdown</h4>
                <div className="space-y-3">
                  {history.map((hist, idx) => (
                    <div key={idx} className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-xs transition-all duration-200" id={`history-card-${idx}`}>
                      <button
                        type="button"
                        onClick={() => setExpandedHistIdx(expandedHistIdx === idx ? null : idx)}
                        className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="bg-zinc-50 text-brand-navy text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                              Question {idx + 1}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getScoreColor(hist.score)}`}>
                              Score: {hist.score}/100
                            </span>
                          </div>
                          <p className="text-xs font-bold text-gray-900 line-clamp-1">"{hist.question}"</p>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-gray-400 shrink-0 transform transition-transform duration-200 ${expandedHistIdx === idx ? "rotate-90" : ""}`} />
                      </button>

                      {expandedHistIdx === idx && (
                        <div className="border-t border-gray-50 p-4 bg-slate-50/50 space-y-4 text-xs animate-in slide-in- duration-200">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Your Response</span>
                            <p className="text-slate-700 whitespace-pre-line italic bg-white p-3 rounded-lg border border-slate-100 leading-relaxed font-sans">
                              "{hist.answer}"
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recruiter Critique</span>
                            {renderMarkdown(hist.feedback, true)}
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-brand-navy uppercase tracking-wider block">Recommended Reference Pitch</span>
                            <p className="text-brand-navy whitespace-pre-line italic bg-zinc-50 p-3 rounded-lg border border-zinc-200 leading-relaxed text-justify">
                              "{hist.sampleAnswer}"
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Active Interview Simulator Session Stage */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question / Answer Console */}
          <div className="lg:col-span-6 bg-white border border-gray-100 p-6 rounded-xl shadow-xs space-y-6">
            {/* Progress indicators */}
            <div className="flex justify-between items-center pb-3 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <button 
                onClick={() => {
                  setQuestions([]);
                  setFeedback(null);
                  setUserAnswer("");
                }}
                className="text-[10px] text-brand-navy hover:underline hover:text-brand-navy"
              >
                Reset Interview
              </button>
            </div>

            {/* AI Question display */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="bg-zinc-50 text-brand-navy border border-zinc-200 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                  Interviewer Question
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider select-none">
                    Coach Tip
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCoachTip(!showCoachTip)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      showCoachTip ? "bg-brand-navy" : "bg-gray-200"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                        showCoachTip ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
              <h4 className="text-base font-bold text-gray-900 leading-relaxed">
                "{activeQuestion.question}"
              </h4>

              {/* Best practice tip dropdown / box */}
              {showCoachTip && (
                <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-lg text-xs text-brand-navy space-y-1 animate-in slide-in- duration-200">
                  <strong className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-brand-navy" />
                    <span>Coach Tip / Focus Points:</span>
                  </strong>
                  <p className="text-gray-700 leading-relaxed">{activeQuestion.bestPracticeTip}</p>
                </div>
              )}
            </div>

            {/* Answer typing and voice box */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  How would you like to answer?
                </label>
                
                {/* Selector tabs */}
                <div className="inline-flex rounded-lg p-1 bg-slate-100/80 border border-slate-200/50 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeechRecognition();
                      setInputMode("text");
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      inputMode === "text"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-brand-navy" />
                    <span>Type Answer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputMode("speak");
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      inputMode === "speak"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5 text-brand-navy" />
                    <span>Speak Answer</span>
                  </button>
                </div>
              </div>

              {/* Input view based on selection */}
              {inputMode === "text" ? (
                <div className="space-y-2 animate-in fade-in duration-200">
                  <textarea
                    rows={6}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type your response using STAR methodology (Situation, Task, Action, Result) here..."
                    className="w-full bg-slate-50/50 rounded-lg border border-gray-200 p-3 text-sm focus:border-brand-ocean focus:outline-hidden leading-relaxed font-sans"
                  />
                </div>
              ) : (
                <div className="space-y-4 bg-slate-50/60 border border-slate-200/60 p-5 rounded-xl text-center animate-in fade-in duration-200">
                  {/* Speech Error Banner */}
                  {speechError && (
                    <div className="p-3 bg-zinc-50 text-brand-navy border border-zinc-200 rounded-lg text-[11px] flex items-center gap-1.5 text-left">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{speechError}</span>
                    </div>
                  )}

                  <div className="flex flex-col items-center justify-center space-y-3">
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className={`relative flex items-center justify-center w-16 h-16 rounded-full transition-all duration-300 cursor-pointer ${
                        isRecording 
                          ? "bg-brand-navy text-white ring-4 ring-zinc-900/15  scale-105" 
                          : "bg-brand-navy hover:bg-brand-navy text-white hover:scale-105 shadow-md shadow-zinc-900/5"
                      }`}
                    >
                      {isRecording ? (
                        <MicOff className="w-7 h-7" />
                      ) : (
                        <Mic className="w-7 h-7" />
                      )}
                    </button>
                    <div>
                      <h5 className="text-xs font-bold text-slate-800">
                        {isRecording ? "Recording Active" : "Click to Speak"}
                      </h5>
                      <p className="text-[10px] text-slate-500 mt-1">
                        {isRecording ? "Recording voice audio. Start speaking now..." : "Click to start recording your response using your microphone."}
                      </p>
                    </div>
                  </div>

                  {/* Realtime voice accumulator box */}
                  <div className="space-y-1.5 text-left bg-white border border-slate-100 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Live Transcription Preview
                      </span>
                      {userAnswer && (
                        <button
                          type="button"
                          onClick={() => setUserAnswer("")}
                          className="text-[10px] text-brand-navy hover:underline font-semibold cursor-pointer"
                        >
                          Clear Text
                        </button>
                      )}
                    </div>
                    {userAnswer ? (
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {userAnswer}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        Spoken text will appear here in real-time as you speak...
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Actions */}
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={evaluating || !userAnswer}
                className="bg-brand-navy hover:bg-brand-navy disabled:opacity-50 text-white text-xs font-bold px-5 py-2.5 rounded-lg transition flex items-center gap-1.5 shadow-xs"
              >
                {evaluating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Grading answer...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit & Evaluate Answer</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI grading / Feedback display */}
          <div className="lg:col-span-6 space-y-6">
            {evaluating && (
              <div className="bg-white border border-gray-100 p-8 rounded-xl shadow-xs text-center space-y-4">
                <div className="relative w-12 h-12 mx-auto">
                  <div className="absolute inset-0 border-4 border-zinc-200 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-black rounded-full animate-spin" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-800">Reviewing Answer Performance</h4>
                  <p className="text-xs text-gray-400 mt-1">Evaluating STAR methodology, checking technical parameters, and composing tailored corrections...</p>
                </div>
              </div>
            )}

            {!evaluating && !feedback && !evalError && (
              <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-400 bg-gray-50/50">
                <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-gray-700">Awaiting Answer Submission</h4>
                <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1">Submit your typed or transcribed voice response to receive immediate corporate Recruiter level grading, weaknesses critique, and a polished reference model answer.</p>
              </div>
            )}

            {!evaluating && evalError && (
              <div className="bg-zinc-50 border border-zinc-200 p-6 rounded-xl text-center space-y-4">
                <AlertCircle className="w-10 h-10 text-brand-navy mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-brand-navy">Evaluation Failed</h4>
                  <p className="text-xs text-brand-navy leading-relaxed max-w-sm mx-auto">{evalError}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  className="bg-brand-navy hover:bg-brand-navy text-white text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer"
                >
                  Retry Evaluation
                </button>
              </div>
            )}

            {!evaluating && feedback && (
              <div className="space-y-6">
                {/* Score & feedback */}
                <div className="bg-white border border-gray-100 p-6 rounded-xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      {/* Score circle */}
                      <div className={`w-12 h-12 rounded-full border flex items-center justify-center font-black text-sm ${getScoreColor(feedback.score)}`}>
                        {feedback.score}/100
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">Performance Assessment</h4>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Recruiter Evaluation</span>
                      </div>
                    </div>

                    {currentQuestionIndex < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="bg-gray-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleViewOverallSummary}
                        className="bg-brand-navy hover:bg-brand-navy text-white text-xs font-bold px-4 py-2 rounded-lg transition flex items-center gap-1 shadow-md cursor-pointer "
                      >
                        <span>Finish & View Summary</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Immediate Feedback & Critique</h5>
                    {renderMarkdown(feedback.feedback, true)}
                  </div>
                </div>

                {/* Model answer reference */}
                <div className="bg-zinc-50 border border-zinc-200 p-6 rounded-xl space-y-3">
                  <h5 className="text-xs font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-brand-navy" />
                    <span>How You Could Pitch This (Stellar Model Answer)</span>
                  </h5>
                  <p className="text-[10px] text-brand-navy leading-normal">
                    Here is a customized, high-impact answer formulated specifically using accomplishments from your CV details:
                  </p>
                  <p className="text-xs text-brand-navy leading-relaxed italic text-justify whitespace-pre-line bg-white/70 p-4 rounded-lg border border-zinc-200">
                    "{feedback.sampleAnswer}"
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
