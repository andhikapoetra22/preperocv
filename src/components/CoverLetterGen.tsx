import React, { useState } from "react";
import { CV } from "../types";
import { 
  FileText, Sparkles, Clipboard, Check, Download, RefreshCw, 
  Briefcase, Compass, Link2, AlertTriangle, Lightbulb 
} from "lucide-react";
import AIProgressBar from "./AIProgressBar";
import { useLanguage } from "../lib/i18n";

interface CoverLetterGenProps {
  cv: CV;
}

export default function CoverLetterGen({ cv }: CoverLetterGenProps) {
  const { t, lang } = useLanguage();
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [industry, setIndustry] = useState("Technology");
  const [customDirections, setCustomDirections] = useState("");
  const [scraping, setScraping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scrapeError, setScrapeError] = useState("");
  const [generateError, setGenerateError] = useState("");
  const [copied, setCopied] = useState(false);
  const [coverLetter, setCoverLetter] = useState<{
    coverLetterText: string;
    companyName: string;
    roleName: string;
    tips: string[];
  } | null>(null);

  const industries = [
    "Technology",
    "Finance & Banking",
    "Healthcare & Biotech",
    "Marketing & Creative",
    "Sales & Business Development",
    "Operations & Project Management",
    "Consulting",
    "General / Other"
  ];

  // Try to scrape job details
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
        throw new Error(data.error || "Failed to retrieve webpage details");
      }
      setJobDescription(data.text);
    } catch (err: any) {
      setScrapeError(err.message || "Failed to fetch webpage directly. Please paste description text instead.");
    } finally {
      setScraping(false);
    }
  };

  const handleGenerate = async () => {
    if (!jobDescription) return;
    setLoading(true);
    setGenerateError("");
    setCoverLetter(null);
    try {
      const res = await fetch("/api/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, jobDescription, industry, customDirections, language: lang })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Cover Letter service failed");
      }
      setCoverLetter(data);
    } catch (err: any) {
      console.error(err);
      setGenerateError(err?.message || "Failed to generate cover letter. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!coverLetter) return;
    navigator.clipboard.writeText(coverLetter.coverLetterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAsFile = () => {
    if (!coverLetter) return;
    const filename = `${coverLetter.companyName.replace(/[^a-z0-9]/gi, '_')}_Cover_Letter.txt`;
    const element = document.createElement("a");
    const file = new Blob([coverLetter.coverLetterText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      {/* SaaS Page Header */}
      <div className="pb-5 border-b border-brand-mist space-y-1">
        <h2 className="text-xl sm:text-2xl font-semibold text-brand-navy tracking-[-0.02em]">
          {t("cover.title")}
        </h2>
        <p className="text-xs text-zinc-500">
          {t("cover.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Input Configuration Form */}
        <div className="lg:col-span-5 bg-white border border-brand-mist rounded-xl shadow-[0_1px_2px_rgba(1,12,30,0.03)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-brand-mist bg-[#fbfcfd] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-ocean" />
              <span className="text-xs font-semibold text-brand-navy">{t("cover.configTitle")}</span>
            </div>
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              {t("cover.cvSynced")}
            </span>
          </div>
          <div className="p-5 space-y-5">

          {/* Industry dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-zinc-400" />
              <span>{t("cover.industryLabel")}</span>
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-800 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden bg-white transition-all"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          {/* Job Portal URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-zinc-400" />
              <span>{t("cover.urlLabel")}</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. indeed.com/viewjob?..."
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
              />
              <button
                type="button"
                onClick={handleScrape}
                disabled={scraping || !jobUrl}
                className="bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors shrink-0"
              >
                {scraping ? t("tailor.scraping") : t("tailor.scrape")}
              </button>
            </div>
            {scrapeError && (
              <p className="text-xs text-brand-navy bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{scrapeError}</span>
              </p>
            )}
          </div>

          {/* Job Description text */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-700">{t("cover.descLabel")}</label>
            <textarea
              rows={6}
              placeholder={t("cover.descPlaceholder")}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
            />
          </div>

          {/* Custom Directions / Specific Guidance */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <label className="block text-xs font-medium text-zinc-700">{t("cover.customLabel")}</label>
              <span className="text-[10px] text-brand-ocean bg-brand-ocean-soft border border-brand-ocean/25 px-2 py-0.5 rounded-full font-medium">{t("cover.optional")}</span>
            </div>
            <textarea
              rows={3}
              placeholder={t("cover.customPlaceholder")}
              value={customDirections}
              onChange={(e) => setCustomDirections(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
            />
          </div>

          {generateError && (
            <div className="p-3 bg-rose-50 border border-rose-200/70 rounded-xl text-xs text-rose-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{generateError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !jobDescription}
            className="w-full bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white font-medium py-2.5 rounded-xl text-[13px] transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t("cover.generatingBtn")}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-brand-aqua" />
                <span>{t("cover.generateBtn")}</span>
              </>
            )}
          </button>
          </div>
        </div>

        {/* Right Output Cover Letter Preview Box */}
        <div className="lg:col-span-7 space-y-5">
          {loading && (
            <AIProgressBar
              title="Drafting Cover Letter"
              estimatedSeconds={6}
              stages={[
                "Analyzing role requirements & company context...",
                `Adapting tone for ${industry}...`,
                "Highlighting matching achievements from your CV...",
                "Polishing final letter & strategy tips..."
              ]}
            />
          )}

          {!loading && !coverLetter && (
            <div className="border border-dashed border-brand-sand rounded-2xl p-12 text-center bg-white/60">
              <FileText className="w-8 h-8 text-zinc-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-zinc-800">{t("cover.emptyTitle")}</h4>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto mt-1 leading-relaxed">
                {t("cover.emptyDesc")}
              </p>
            </div>
          )}

          {!loading && coverLetter && (
            <div className="space-y-5">
              {/* Cover Letter Document Area */}
              <div className="bg-white border border-brand-mist rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                {/* Header Actions */}
                <div className="px-5 py-3.5 border-b border-brand-mist bg-zinc-50/70 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Briefcase className="w-4 h-4 text-brand-navy shrink-0" />
                    <span className="text-xs font-semibold text-zinc-800 truncate">
                      {coverLetter.roleName} · {coverLetter.companyName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={copyToClipboard}
                      className="px-2.5 py-1.5 text-zinc-600 hover:text-brand-navy rounded-lg hover:bg-zinc-200/60 transition-colors flex items-center gap-1.5 text-xs font-medium"
                      title="Copy to clipboard"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-brand-navy" />
                          <span className="text-brand-navy">Copied</span>
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={downloadAsFile}
                      className="px-2.5 py-1.5 text-zinc-600 hover:text-brand-navy rounded-lg hover:bg-zinc-200/60 transition-colors flex items-center gap-1.5 text-xs font-medium"
                      title="Download text file"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                {/* Cover letter text box */}
                <div className="p-6 sm:p-8">
                  <div className="text-sm text-zinc-800 leading-relaxed font-serif whitespace-pre-line max-w-[650px] mx-auto">
                    {coverLetter.coverLetterText}
                  </div>
                </div>
              </div>

              {/* Tips & Strategy Panel */}
              {coverLetter.tips && coverLetter.tips.length > 0 && (
                <div className="bg-white border border-brand-mist p-5 rounded-2xl space-y-3">
                  <h5 className="text-xs font-semibold text-brand-navy flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-brand-ocean" />
                    <span>Application Strategy Tips</span>
                  </h5>
                  <ul className="space-y-2 pl-4 list-disc text-xs text-zinc-600 leading-relaxed">
                    {coverLetter.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
