import React, { useState, useRef } from "react";
import { CV, MatchAnalysis, TailoredSuggestion } from "../types";
import { 
  Sparkles, Check, Link2, TrendingUp, AlertCircle, X, ChevronRight, 
  RefreshCw, CheckCircle, FileText, ArrowRight, HelpCircle, AlertTriangle,
  Upload, Award, ClipboardCheck, CheckCircle2, ListChecks
} from "lucide-react";
import CVPreview from "./CVPreview";
import AIProgressBar from "./AIProgressBar";
import { useLanguage } from "../lib/i18n";

interface AITailorProps {
  cv: CV;
  onApplyChanges: (updatedCV: CV) => void;
}

interface ATSResult {
  atsScore: number;
  experienceScore: number;
  generalFeedback: string;
  workExperienceRecommendations: (string | {
    targetRole?: string;
    originalBullet?: string;
    rewrittenBullet?: string;
    recommendation: string;
  })[];
  otherSectionRecommendations: { section: string; suggestion: string }[];
}

export default function AITailor({ cv, onApplyChanges }: AITailorProps) {
  const { t, lang } = useLanguage();
  // Navigation & UI States
  const [subTab, setSubTab] = useState<"grading" | "matching">("grading");
  const [inputExpanded, setInputExpanded] = useState(true);

  // Keep track of applied recommendations
  const [appliedRecs, setAppliedRecs] = useState<string[]>([]);

  // Drag-and-Drop & Parser States
  const [showUploader, setShowUploader] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parseStatus, setParseStatus] = useState<string>("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseSuccess, setParseSuccess] = useState<boolean>(false);

  // Grading Tab States (ATS Evaluation)
  const [gradingResult, setGradingResult] = useState<ATSResult | null>(null);
  const [isGradingLoading, setIsGradingLoading] = useState<boolean>(false);
  const [gradingError, setGradingError] = useState<string | null>(null);
  const [applyingRec, setApplyingRec] = useState<string | null>(null);
  const [gradingSuccessMsg, setGradingSuccessMsg] = useState<string | null>(null);

  // Matching Tab States (Job Matching / Tailor)
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [customDirections, setCustomDirections] = useState("");
  const [scraping, setScraping] = useState(false);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [scrapeError, setScrapeError] = useState("");
  const [matchingError, setMatchingError] = useState("");
  const [analysis, setAnalysis] = useState<MatchAnalysis | null>(null);
  const [appliedChangesCount, setAppliedChangesCount] = useState<number>(0);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Record<number, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag-and-Drop Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleParseResumeFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleParseResumeFile(e.target.files[0]);
    }
  };

  // Multimodal resume file parser
  const handleParseResumeFile = async (file: File) => {
    setParseError(null);
    setParseSuccess(false);
    setUploadFile(file);

    const validTypes = [
      "application/pdf",
      "text/plain",
      "image/png",
      "image/jpeg",
      "image/jpg"
    ];

    if (!validTypes.includes(file.type) && !file.name.endsWith(".txt")) {
      setParseError("Please upload a supported file: PDF, Text (.txt), PNG, or JPEG.");
      return;
    }

    if (file.size > 4.5 * 1024 * 1024) {
      setParseError("File is too large (maximum size is 4.5MB).");
      return;
    }

    setIsParsing(true);
    setParseStatus("Reading your document file...");

    try {
      let bodyData: any = {};

      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        const text = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string || "");
          reader.onerror = (err) => reject(err);
          reader.readAsText(file);
        });
        bodyData = { text };
      } else {
        setParseStatus("Preparing document bytes...");
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const resultStr = reader.result as string;
            const base64 = resultStr.split(",")[1];
            resolve(base64);
          };
          reader.onerror = (err) => reject(err);
          reader.readAsDataURL(file);
        });
        bodyData = {
          fileData: base64Data,
          mimeType: file.type
        };
      }

      // Simulate step-by-step progress logging for smooth UX
      const statusIntervals = [
        "Analyzing layout structure & typography...",
        "Scraping professional contact details...",
        "Identifying employment records and dates...",
        "Structuring education credentials...",
        "Parsing core technical skills...",
        "Populating into ATS blueprint template..."
      ];

      let statusIdx = 0;
      const intervalId = setInterval(() => {
        if (statusIdx < statusIntervals.length) {
          setParseStatus(statusIntervals[statusIdx]);
          statusIdx++;
        }
      }, 1500);

      const response = await fetch("/api/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData)
      });

      clearInterval(intervalId);

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error! status: ${response.status}`);
      }

      const parsedData = await response.json();
      
      // Map to full CV schema object
      const finalCV: CV = {
        id: Math.random().toString(36).substring(2, 9),
        name: parsedData.personalData?.fullName ? `${parsedData.personalData.fullName}'s Scraped CV` : "Scraped CV Profile",
        updatedAt: new Date().toISOString(),
        personalData: {
          fullName: parsedData.personalData?.fullName || "",
          jobTitle: parsedData.personalData?.jobTitle || "",
          email: parsedData.personalData?.email || "",
          phone: parsedData.personalData?.phone || "",
          location: parsedData.personalData?.location || "",
          website: parsedData.personalData?.website || "",
          linkedin: parsedData.personalData?.linkedin || "",
          github: parsedData.personalData?.github || ""
        },
        summary: parsedData.summary || "",
        experience: parsedData.experience || [],
        education: parsedData.education || [],
        skills: parsedData.skills || [],
        projects: parsedData.projects || [],
        certifications: parsedData.certifications || [],
        languages: parsedData.languages || [],
        achievements: parsedData.achievements || [],
        organizations: parsedData.organizations || []
      };

      onApplyChanges(finalCV);
      setParseSuccess(true);
      // Reset any previous audit results so they are evaluated fresh on this new CV
      setGradingResult(null);
      setAnalysis(null);
    } catch (err: any) {
      console.error(err);
      setParseError(err.message || "Failed to parse document. Please try copying and pasting text into the Architect instead!");
    } finally {
      setIsParsing(false);
    }
  };

  // ================= GRADING TAB HANDLERS =================

  const handleRunAudit = async () => {
    setIsGradingLoading(true);
    setGradingError(null);
    setGradingSuccessMsg(null);
    try {
      const response = await fetch("/api/evaluate-ats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, language: lang })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setGradingResult(data);
      setAppliedRecs([]); // Clear applied tracking on fresh audit
    } catch (err: any) {
      console.error(err);
      setGradingError("Failed to generate ATS evaluation. Please try again.");
    } finally {
      setIsGradingLoading(false);
    }
  };

  const handleApplyRecommendation = async (
    recommendation: string,
    directPatch?: { originalBullet?: string; rewrittenBullet?: string }
  ) => {
    if (applyingRec) return;
    setGradingError(null);
    setGradingSuccessMsg(null);

    // Instant 0ms client-side swap when we already have the exact bullet rewrite
    if (directPatch?.originalBullet && directPatch?.rewrittenBullet && cv.experience?.length) {
      const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const targetNorm = normalize(directPatch.originalBullet);
      const updatedCV = JSON.parse(JSON.stringify(cv)) as CV;
      let matched = false;

      for (const exp of updatedCV.experience) {
        if (!Array.isArray(exp.bullets)) continue;
        const idx = exp.bullets.findIndex((b) => {
          const bNorm = normalize(b);
          return bNorm === targetNorm || bNorm.includes(targetNorm) || targetNorm.includes(bNorm);
        });
        if (idx !== -1) {
          exp.bullets[idx] = directPatch.rewrittenBullet.trim();
          matched = true;
          break;
        }
      }

      if (matched) {
        updatedCV.updatedAt = new Date().toISOString();
        onApplyChanges(updatedCV);
        setGradingSuccessMsg("Applied bullet rewrite instantly to your live CV preview.");
        setAppliedRecs((prev) => [...prev, recommendation]);
        return;
      }
    }

    setApplyingRec(recommendation);
    try {
      const response = await fetch("/api/apply-ats-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, recommendation })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }

      const updatedCV = await response.json();
      onApplyChanges(updatedCV);
      setGradingSuccessMsg(`Applied optimization: "${recommendation.substring(0, 60)}..."`);
      setAppliedRecs(prev => [...prev, recommendation]);
    } catch (err: any) {
      console.error(err);
      setGradingError(err.message || "Failed to auto-apply recommendation. Please edit manually.");
    } finally {
      setApplyingRec(null);
    }
  };

  // ================= MATCHING TAB HANDLERS =================

  const handleScrape = async () => {
    if (!jobUrl) return;
    setScraping(true);
    setScrapeError("");
    setJobDescription("");
    try {
      const res = await fetch("/api/scrape-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: jobUrl })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch webpage details");
      }
      setJobDescription(data.text);
    } catch (err: any) {
      setScrapeError(err.message || "Could not retrieve page content. Please paste description text below instead!");
    } finally {
      setScraping(false);
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription) return;
    setMatchingLoading(true);
    setMatchingError("");
    setAnalysis(null);
    setAppliedChangesCount(0);
    try {
      const res = await fetch("/api/analyze-and-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, jobDescription, customDirections, language: lang })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI matching service failed");
      }
      setAnalysis(data);
      setInputExpanded(false);
      // Check all suggestions by default
      if (data.suggestions) {
        const selectedMap: Record<number, boolean> = {};
        data.suggestions.forEach((_: any, idx: number) => {
          selectedMap[idx] = true;
        });
        setSelectedSuggestions(selectedMap);
      }
    } catch (err: any) {
      setMatchingError(err.message || "An error occurred while analyzing with AI.");
    } finally {
      setMatchingLoading(false);
    }
  };

  const toggleSuggestion = (index: number) => {
    setSelectedSuggestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleApplySelectedChanges = () => {
    if (!analysis || !analysis.suggestions) return;

    const updatedCV = JSON.parse(JSON.stringify(cv)) as CV;
    let count = 0;

    analysis.suggestions.forEach((sug, idx) => {
      if (!selectedSuggestions[idx]) return;

      const section = sug.section.trim();
      const field = sug.field.trim();

      try {
        if (section === "summary") {
          updatedCV.summary = sug.suggestedText;
          count++;
        }
        else if (section.startsWith("skills")) {
          const match = section.match(/skills\[(\d+)\]/);
          if (match) {
            const skillIndex = parseInt(match[1]);
            if (updatedCV.skills[skillIndex]) {
              const newItems = sug.suggestedText.split(",").map((i: string) => i.trim()).filter(Boolean);
              updatedCV.skills[skillIndex].items = Array.from(new Set([...updatedCV.skills[skillIndex].items, ...newItems]));
              count++;
            }
          } else if (updatedCV.skills[0]) {
            const newItems = sug.suggestedText.split(",").map((i: string) => i.trim()).filter(Boolean);
            updatedCV.skills[0].items = Array.from(new Set([...updatedCV.skills[0].items, ...newItems]));
            count++;
          }
        }
        else if (section.startsWith("experience")) {
          const match = section.match(/experience\[(\d+)\]/);
          if (match) {
            const expIndex = parseInt(match[1]);
            const exp = updatedCV.experience[expIndex];
            if (exp) {
              const bulletMatch = field.match(/bullets\[(\d+)\]/);
              if (bulletMatch) {
                const bulletIndex = parseInt(bulletMatch[1]);
                if (exp.bullets && bulletIndex >= 0 && bulletIndex < exp.bullets.length) {
                  exp.bullets[bulletIndex] = sug.suggestedText;
                  count++;
                }
              } else if (field === "role" || field === "title") {
                exp.role = sug.suggestedText;
                count++;
              }
            }
          }
        }
        else if (section.startsWith("projects")) {
          const match = section.match(/projects\[(\d+)\]/);
          if (match) {
            const projIndex = parseInt(match[1]);
            const proj = updatedCV.projects[projIndex];
            if (proj) {
              const descMatch = field.match(/description\[(\d+)\]/);
              if (descMatch) {
                const descIndex = parseInt(descMatch[1]);
                if (proj.description && descIndex >= 0 && descIndex < proj.description.length) {
                  proj.description[descIndex] = sug.suggestedText;
                  count++;
                }
              }
            }
          }
        }
      } catch (err) {
        console.error("Failed to apply suggestion", section, field, err);
      }
    });

    if (count > 0) {
      updatedCV.updatedAt = new Date().toISOString();
      updatedCV.name = `${cv.name} (Job Matched)`;
      onApplyChanges(updatedCV);
      setAppliedChangesCount(count);
      setSelectedSuggestions({});
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-700 bg-emerald-50 border-emerald-200";
    if (score >= 55) return "text-amber-700 bg-amber-50 border-amber-200";
    return "text-rose-700 bg-rose-50 border-rose-200";
  };

  const getScoreRingColor = (score: number) => {
    if (score >= 80) return "border-emerald-500";
    if (score >= 55) return "border-amber-500";
    return "border-rose-500";
  };

  return (
    <div className="space-y-6">
      {/* SaaS Page Header + Underline Page Tabs */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-semibold text-brand-navy tracking-[-0.02em]">
            {t("tailor.title")}
          </h2>
          <p className="text-xs text-zinc-500">
            {t("tailor.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-6 border-b border-brand-mist">
          <button
            type="button"
            onClick={() => setSubTab("grading")}
            className={`relative pb-3 text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-colors ${
              subTab === "grading"
                ? "text-brand-navy font-semibold"
                : "text-zinc-500 hover:text-brand-navy"
            }`}
          >
            <ClipboardCheck className={`w-4 h-4 ${subTab === "grading" ? "text-brand-ocean" : "text-zinc-400"}`} />
            <span>{t("tailor.tabGrading")}</span>
            {subTab === "grading" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-ocean rounded-t-full" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSubTab("matching")}
            className={`relative pb-3 text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-colors ${
              subTab === "matching"
                ? "text-brand-navy font-semibold"
                : "text-zinc-500 hover:text-brand-navy"
            }`}
          >
            <ListChecks className={`w-4 h-4 ${subTab === "matching" ? "text-brand-ocean" : "text-zinc-400"}`} />
            <span>{t("tailor.tabMatching")}</span>
            {subTab === "matching" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-ocean rounded-t-full" />
            )}
          </button>
        </div>
      </div>

      {/* Main Dual-Column Layout Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Interactive Tool Box */}
        <div className="lg:col-span-6 space-y-5 min-w-0">

          {/* CV / Resume Source Selection: Compact button when active profile is already selected */}
          <div className="bg-white border border-brand-mist rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_1px_2px_rgba(1,12,30,0.03)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] text-zinc-400 font-medium block">{t("tailor.activeProfile")}</span>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <FileText className="w-4 h-4 text-brand-ocean shrink-0" />
                  <span className="text-sm font-semibold text-brand-navy truncate max-w-[220px] sm:max-w-none">
                    {cv.personalData?.fullName || "Empty Profile Name"}
                  </span>
                  <span className="text-[11px] bg-brand-mist/75 text-zinc-600 px-2 py-0.5 rounded-full font-medium shrink-0">
                    {cv.personalData?.jobTitle || "No Title"}
                  </span>
                </div>
              </div>
              <input 
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.txt,.png,.jpg,.jpeg"
                onChange={handleFileChange}
              />
            </div>

            {/* Custom Drag-and-Drop Area (only shown when no active profile is loaded) */}
            {!cv.personalData?.fullName && (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2.5 ${
                  dragActive 
                    ? "border-brand-ocean bg-brand-ocean-soft/40" 
                    : "border-zinc-300 hover:border-brand-ocean/50 bg-zinc-50/40"
                }`}
              >
                <div className="w-9 h-9 bg-white border border-zinc-200 rounded-full flex items-center justify-center text-zinc-600 shadow-2xs">
                  <Upload className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-zinc-800">{t("tailor.dropPrompt")}</p>
                  <p className="text-[11px] text-zinc-400">{t("tailor.dropHint")}</p>
                </div>
              </div>
            )}

            {/* Parsing Progress / Logs */}
            {isParsing && (
              <AIProgressBar
                compact
                title="Parsing CV document"
                estimatedSeconds={7}
                stages={[
                  "Reading document structure...",
                  "Extracting contact & experience history...",
                  "Structuring skills & education...",
                  "Loading into live ATS preview..."
                ]}
              />
            )}

            {parseError && (
              <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-brand-navy flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{parseError}</span>
              </div>
            )}

            {parseSuccess && (
              <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-brand-navy flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-navy shrink-0" />
                <span>Resume parsed and loaded into your live preview.</span>
              </div>
            )}
          </div>

          {/* ================= 1. ATS GRADING PANEL ================ */}
          {subTab === "grading" && (
            <div className="space-y-5">
              
              {/* Trigger Area if result doesn't exist */}
              {!gradingResult && !isGradingLoading && (
                <div className="bg-white border border-brand-mist rounded-2xl p-8 text-center space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="w-11 h-11 rounded-xl bg-brand-ocean-soft border border-brand-ocean/25 flex items-center justify-center mx-auto">
                    <Award className="w-5 h-5 text-brand-ocean" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-brand-navy">{t("tailor.readyAuditTitle")}</h4>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
                      {t("tailor.readyAuditDesc")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunAudit}
                    className="bg-brand-navy hover:bg-brand-navy-hover text-white font-medium px-5 py-2.5 rounded-xl text-[13px] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>{t("tailor.runAudit")}</span>
                  </button>
                </div>
              )}

              {/* Loading State */}
              {isGradingLoading && (
                <AIProgressBar
                  title="Running ATS Diagnostic"
                  estimatedSeconds={6}
                  stages={[
                    "Scanning resume structure & formatting...",
                    "Scoring ATS compliance & impact verbs...",
                    "Drafting high-impact bullet rewrites...",
                    "Preparing diagnostic report..."
                  ]}
                />
              )}

              {gradingError && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 text-brand-navy text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{gradingError}</span>
                </div>
              )}

              {gradingSuccessMsg && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 text-brand-navy text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-navy shrink-0 mt-0.5" />
                  <span>{gradingSuccessMsg}</span>
                </div>
              )}

              {/* Grading Results Panel */}
              {gradingResult && !isGradingLoading && (
                <div className="space-y-5">
                  
                  {/* Grid of Scores */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl border border-brand-mist flex items-center gap-4 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                      <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center bg-white shrink-0 font-bold text-base tabular-nums ${getScoreRingColor(gradingResult.atsScore)} text-brand-navy`}>
                        {gradingResult.atsScore}%
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-[11px] font-medium text-zinc-500">Overall ATS Score</p>
                        <p className="text-sm font-semibold text-brand-navy">
                          {gradingResult.atsScore >= 80 ? "Strong Grade" :
                           gradingResult.atsScore >= 55 ? "Solid Baseline" :
                           "Needs Optimization"}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl border border-brand-mist flex items-center gap-4 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                      <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center bg-white shrink-0 font-bold text-base tabular-nums ${getScoreRingColor(gradingResult.experienceScore)} text-brand-navy`}>
                        {gradingResult.experienceScore}%
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-[11px] font-medium text-zinc-500">Experience Impact</p>
                        <p className="text-sm font-semibold text-brand-navy">
                          {gradingResult.experienceScore >= 80 ? "Metrics Verified" :
                           gradingResult.experienceScore >= 55 ? "Add Quantifiers" :
                           "Strengthen Bullets"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* General Coach Report Feedback */}
                  <div className="bg-white border border-brand-mist p-5 rounded-2xl space-y-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <span className="text-xs text-brand-navy font-semibold block">Overall Assessment</span>
                    <p className="text-xs text-zinc-600 leading-relaxed">{gradingResult.generalFeedback}</p>
                  </div>

                  {/* Action Item 1: Work Experience Recommendations */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-zinc-800 px-0.5">Work Experience Improvements</h4>
                    <div className="space-y-3">
                      {gradingResult.workExperienceRecommendations.map((rec, i) => {
                        const isObj = typeof rec === "object" && rec !== null;
                        const recommendationText = isObj ? rec.recommendation : rec as unknown as string;
                        const targetRole = isObj ? rec.targetRole : "";
                        const originalBullet = isObj ? rec.originalBullet : "";
                        const rewrittenBullet = isObj ? rec.rewrittenBullet : "";
                        const recKey = rewrittenBullet || recommendationText;
                        const isApplied = appliedRecs.includes(recKey);

                        return (
                          <div key={i} className="bg-white border border-brand-mist rounded-xl p-5 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <span className="text-[11px] font-semibold text-zinc-700 bg-brand-mist/75 w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 tabular-nums">{i + 1}</span>
                                <div className="space-y-2.5 flex-1 min-w-0">
                                  {targetRole && (
                                    <div>
                                      <span className="text-[11px] font-medium bg-brand-ocean-soft text-brand-ocean px-2 py-0.5 rounded-md">
                                        {targetRole}
                                      </span>
                                    </div>
                                  )}
                                  {originalBullet && (
                                    <div className="text-xs text-zinc-500 bg-zinc-50 border border-zinc-200/60 rounded-lg p-3 italic leading-relaxed">
                                      <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 not-italic block mb-1">Original Bullet</span>
                                      "{originalBullet}"
                                    </div>
                                  )}
                                  {rewrittenBullet && (
                                    <div className="text-xs text-brand-navy bg-brand-ocean-soft/70 border border-brand-ocean/25 rounded-lg p-3 font-medium leading-relaxed">
                                      <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-ocean block mb-1">Suggested Rewrite</span>
                                      {rewrittenBullet}
                                    </div>
                                  )}
                                  <div className="text-xs text-zinc-600 leading-relaxed">
                                    {!rewrittenBullet && originalBullet && <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">Suggested Rewrite</span>}
                                    {recommendationText}
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 self-end sm:self-start">
                                {isApplied ? (
                                  <div className="flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-lg px-2.5 py-1.5 text-xs font-medium">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Applied</span>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleApplyRecommendation(recKey, { originalBullet, rewrittenBullet })}
                                    disabled={!!applyingRec}
                                    className="bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white font-medium text-xs px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                                  >
                                    {applyingRec === recKey ? (
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Sparkles className="w-3 h-3 text-brand-aqua" />
                                    )}
                                    <span>Apply</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Item 2: Other Section Recommendations */}
                  {gradingResult.otherSectionRecommendations && gradingResult.otherSectionRecommendations.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold text-zinc-800 px-0.5">Other Sections</h4>
                      <div className="space-y-3">
                        {gradingResult.otherSectionRecommendations.map((rec, i) => {
                          const recommendationKey = `In the ${rec.section} section: ${rec.suggestion}`;
                          const isApplied = appliedRecs.includes(recommendationKey);

                          return (
                            <div key={i} className="bg-white border border-brand-mist rounded-xl p-5 space-y-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                              <span className="inline-block text-[11px] font-medium bg-brand-mist/75 text-zinc-700 px-2 py-0.5 rounded-md">
                                {rec.section}
                              </span>
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <p className="text-xs text-zinc-600 leading-relaxed flex-1">{rec.suggestion}</p>
                                
                                <div className="shrink-0 self-end sm:self-center">
                                  {isApplied ? (
                                    <div className="flex items-center gap-1 text-brand-navy bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs font-medium">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Applied</span>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleApplyRecommendation(recommendationKey)}
                                      disabled={!!applyingRec}
                                      className="bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 font-medium text-xs px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                                    >
                                      {applyingRec === recommendationKey ? (
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="w-3 h-3 text-brand-navy" />
                                      )}
                                      <span>Apply</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Re-run Button */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleRunAudit}
                      disabled={isGradingLoading}
                      className="w-full bg-white hover:bg-zinc-50 border border-[#dce0e6] text-zinc-800 font-medium py-2.5 rounded-xl text-[13px] transition-colors flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Re-run ATS Diagnostic</span>
                    </button>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* ================= 2. JOB MATCH PANEL ================== */}
          {subTab === "matching" && (
            <div className="space-y-5">
              
              {/* Collapsible Input Form Container */}
              <div className="bg-white border border-brand-mist rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                {analysis && (
                  <button
                    type="button"
                    onClick={() => setInputExpanded(!inputExpanded)}
                    className="w-full flex items-center justify-between px-5 py-3.5 bg-zinc-50/70 border-b border-brand-mist hover:bg-brand-mist/75/70 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-navy" />
                      <span className="text-xs font-semibold text-zinc-800">Target Job Details</span>
                    </div>
                    <span className="text-xs font-medium text-brand-navy">
                      {inputExpanded ? "Hide" : "Edit & Re-run"}
                    </span>
                  </button>
                )}

                {(inputExpanded || !analysis) && (
                  <div className="p-6 space-y-5">
                    {/* Link Scraper Box */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700">Job Posting URL</label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Link2 className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                          <input
                            type="text"
                            placeholder="e.g. linkedin.com/jobs/view/..."
                            value={jobUrl}
                            onChange={(e) => setJobUrl(e.target.value)}
                            className="w-full rounded-lg border border-zinc-200 pl-9 pr-3 py-2 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleScrape}
                          disabled={scraping || !jobUrl}
                          className="bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors shrink-0"
                        >
                          {scraping ? "Scraping..." : "Scrape"}
                        </button>
                      </div>
                      {scrapeError && (
                        <p className="text-xs text-brand-navy bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{scrapeError}</span>
                        </p>
                      )}
                      <p className="text-[11px] text-zinc-400">Some job boards block scraping; you can always paste the description below.</p>
                    </div>

                    {/* Job description paste area */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700">Job Description & Requirements</label>
                      <textarea
                        rows={6}
                        placeholder="Paste the full job requirements, technologies, and qualifications here..."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
                      />
                    </div>

                    {/* Custom directions / instructions field */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-700">Custom Tailoring Directions (Optional)</label>
                      <textarea
                        rows={3}
                        placeholder="e.g. Highlight transition into engineering or emphasize cloud leadership..."
                        value={customDirections}
                        onChange={(e) => setCustomDirections(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={matchingLoading || !jobDescription}
                      className="w-full bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white font-medium py-2.5 rounded-xl text-[13px] transition-colors flex items-center justify-center gap-2"
                    >
                      {matchingLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Analyzing alignment...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-zinc-400" />
                          <span>Analyze & Match with CV</span>
                        </>
                      )}
                    </button>

                    {matchingError && (
                      <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-brand-navy flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{matchingError}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Match Result States */}
              {matchingLoading && (
                <AIProgressBar
                  title="Analyzing Job Alignment"
                  estimatedSeconds={7}
                  stages={[
                    "Extracting target job requirements...",
                    "Comparing CV keywords & experience...",
                    "Identifying missing ATS keywords...",
                    "Generating tailored rewrite suggestions..."
                  ]}
                />
              )}

              {!matchingLoading && !analysis && (
                <div className="border border-dashed border-brand-sand rounded-2xl p-10 text-center bg-white/60">
                  <Sparkles className="w-7 h-7 text-zinc-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-zinc-800">No job match loaded yet</h4>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1 leading-relaxed">
                    Paste a job description above and run matching to see missing keywords and tailored suggestions.
                  </p>
                </div>
              )}

              {/* Active Match Report */}
              {!matchingLoading && analysis && (
                <div className="space-y-5">
                  
                  {/* Score & Insights Card */}
                  <div className="bg-white border border-brand-mist p-6 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-bold text-base tabular-nums shrink-0 ${getScoreColor(analysis.matchScore)}`}>
                          {analysis.matchScore}%
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-brand-navy">ATS Match Score</h4>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {analysis.matchScore >= 80 ? "Strong alignment. Minimal tailoring needed." :
                             analysis.matchScore >= 55 ? "Moderate alignment. Add missing keywords below." :
                             "Low alignment. Apply the suggested optimizations."}
                          </p>
                        </div>
                      </div>

                      {analysis.suggestions && analysis.suggestions.length > 0 && (
                        <button
                          type="button"
                          onClick={handleApplySelectedChanges}
                          className="bg-brand-navy hover:bg-brand-navy-hover text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Apply Checked ({Object.values(selectedSuggestions).filter(Boolean).length})</span>
                        </button>
                      )}
                    </div>

                    {appliedChangesCount > 0 && (
                      <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-brand-navy flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-brand-navy shrink-0" />
                        <span>Applied {appliedChangesCount} updates to your live CV preview.</span>
                      </div>
                    )}

                    {/* Grid of Matched vs Missing */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-emerald-50/50 border border-emerald-200/70 p-4 rounded-xl space-y-2.5">
                        <span className="text-[11px] text-emerald-800 font-semibold block">Matched Keywords ({analysis.matchingSkills.length})</span>
                        {analysis.matchingSkills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {analysis.matchingSkills.map((sk, i) => (
                              <span key={i} className="text-[11px] px-2 py-0.5 bg-white border border-emerald-200 text-emerald-800 font-medium rounded-full">{sk}</span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-400 italic">No matched keywords found.</p>
                        )}
                      </div>

                      <div className="bg-rose-50/50 border border-rose-200/70 p-4 rounded-xl space-y-2.5">
                        <span className="text-[11px] text-rose-800 font-semibold block">Missing Keywords ({analysis.missingSkills.length})</span>
                        {analysis.missingSkills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {analysis.missingSkills.map((sk, i) => (
                              <span key={i} className="text-[11px] px-2 py-0.5 bg-white border border-rose-200 text-rose-800 font-medium rounded-full">{sk}</span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-emerald-700 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> All major keywords covered.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Coach reasoning report */}
                    <div className="border-t border-zinc-100 pt-4 text-xs text-zinc-600 space-y-1.5">
                      <p className="font-semibold text-brand-navy">Alignment Summary</p>
                      <p className="leading-relaxed whitespace-pre-line">{analysis.reasoning}</p>
                    </div>
                  </div>

                  {/* Suggestions list */}
                  {analysis.suggestions && analysis.suggestions.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold text-zinc-800 px-0.5">Optimization Suggestions</h4>
                      <div className="space-y-3">
                        {analysis.suggestions.map((sug, idx) => {
                          const isSelected = !!selectedSuggestions[idx];
                          return (
                            <div key={idx} className={`bg-white border rounded-xl p-5 space-y-3 transition-all ${isSelected ? "border-zinc-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)]" : "border-brand-mist opacity-75"}`}>
                              {/* Suggestion header */}
                              <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
                                <div className="flex items-center gap-2.5">
                                  <input
                                    type="checkbox"
                                    id={`sug-check-${idx}`}
                                    checked={isSelected}
                                    onChange={() => toggleSuggestion(idx)}
                                    className="rounded border-zinc-300 text-brand-navy focus:ring-zinc-900 h-4 w-4 cursor-pointer"
                                  />
                                  <label htmlFor={`sug-check-${idx}`} className="text-xs font-semibold text-brand-navy capitalize cursor-pointer">
                                    {sug.section.replace(/\[\d+\]/g, "")}
                                  </label>
                                </div>
                                <span className="text-[11px] text-zinc-400 font-mono">{sug.field}</span>
                              </div>

                              {/* Comparatives */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div className="bg-zinc-50 border border-zinc-200/60 rounded-lg p-3">
                                  <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-1">Original</span>
                                  <p className="text-zinc-600 leading-relaxed">{sug.originalText || "(Empty)"}</p>
                                </div>

                                <div className="bg-brand-ocean-soft border border-brand-ocean/25 rounded-lg p-3">
                                  <span className="text-[10px] text-brand-ocean font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 text-brand-ocean" />
                                    <span>Suggested</span>
                                  </span>
                                  <p className="text-brand-navy font-medium leading-relaxed">{sug.suggestedText}</p>
                                </div>
                              </div>

                              {/* Reasoning for change */}
                              <div className="bg-zinc-50/60 border border-zinc-100 rounded-lg p-3 text-xs">
                                <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-1">Why this helps</span>
                                <p className="text-zinc-600 leading-relaxed">{sug.reasoning}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          )}

        </div>

        {/* Right Column: Live CV Preview with suggestions highlighted */}
        <div className="lg:col-span-6 min-w-0 lg:sticky lg:top-20">
          <CVPreview 
            cv={cv} 
            highlightedSuggestions={analysis?.suggestions || []} 
          />
        </div>

      </div>
    </div>
  );
}
