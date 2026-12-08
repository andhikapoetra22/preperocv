import React, { useState } from "react";
import { CV } from "../types";
import { 
  Sparkles, Clipboard, Check, Download, RefreshCw, Globe, 
  HelpCircle, Lightbulb, Zap, Send, FileText, Compass, AlertTriangle 
} from "lucide-react";

interface FreelanceProposalGenProps {
  cv: CV;
}

export default function FreelanceProposalGen({ cv }: FreelanceProposalGenProps) {
  const [projectDescription, setProjectDescription] = useState("");
  const [platform, setPlatform] = useState<'Upwork' | 'Fiverr'>('Upwork');
  const [customDirections, setCustomDirections] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [proposal, setProposal] = useState<{
    proposalText: string;
    hook: string;
    questions: string[];
    strategyTips: string[];
  } | null>(null);

  const handleGenerate = async () => {
    if (!projectDescription) return;
    setLoading(true);
    setError("");
    setProposal(null);
    try {
      const res = await fetch("/api/generate-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, projectDescription, platform, customDirections })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Proposal generation failed");
      }
      setProposal(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to generate proposal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!proposal) return;
    navigator.clipboard.writeText(proposal.proposalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadProposal = () => {
    if (!proposal) return;
    const filename = `${platform}_Proposal_Pitch.txt`;
    const element = document.createElement("a");
    const file = new Blob([proposal.proposalText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      {/* SaaS Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-brand-mist">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-semibold text-brand-navy tracking-[-0.02em]">
            Freelance Proposal Writer
          </h2>
          <p className="text-xs text-zinc-500">
            Turn Upwork briefs or Fiverr inquiries into concise, high-conversion proposals tailored to your CV.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-brand-mist rounded-lg text-xs self-start sm:self-auto shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-zinc-500">Source:</span>
          <span className="font-semibold text-brand-navy truncate max-w-[180px]">{cv.name || "Untitled CV"}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Bidding Config Panel */}
        <div className="lg:col-span-5 bg-white border border-brand-mist rounded-xl shadow-[0_1px_2px_rgba(1,12,30,0.03)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-brand-mist bg-[#fbfcfd] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-brand-ocean" />
              <span className="text-xs font-semibold text-brand-navy">Proposal Configuration</span>
            </div>
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              CV Synced
            </span>
          </div>
          <div className="p-5 space-y-5">

          {/* Platform toggle */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-700">Platform</label>
            <div className="grid grid-cols-2 gap-1 bg-brand-mist/75 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setPlatform('Upwork')}
                className={`py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                  platform === 'Upwork' 
                    ? "bg-white text-brand-navy shadow-2xs" 
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-brand-navy" />
                <span>Upwork Bid</span>
              </button>
              <button
                type="button"
                onClick={() => setPlatform('Fiverr')}
                className={`py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                  platform === 'Fiverr' 
                    ? "bg-white text-brand-navy shadow-2xs" 
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-brand-navy" />
                <span>Fiverr Offer</span>
              </button>
            </div>
          </div>

          {/* Project description input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-700">
              Project / Gig Description
            </label>
            <textarea
              rows={7}
              placeholder="Paste the client's project brief, requirements, or direct inquiry..."
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
            />
          </div>

          {/* Custom Directions / Specific Guidance */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <label className="block text-xs font-medium text-zinc-700">Custom Directions</label>
              <span className="text-[10px] text-brand-ocean bg-brand-ocean-soft border border-brand-ocean/25 px-2 py-0.5 rounded-full font-medium">Optional</span>
            </div>
            <textarea
              rows={3}
              placeholder="e.g. Keep under 1200 characters, emphasize e-commerce experience, or offer a quick intro call..."
              value={customDirections}
              onChange={(e) => setCustomDirections(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200/70 rounded-xl text-xs text-rose-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !projectDescription}
            className="w-full bg-brand-navy hover:bg-brand-navy-hover disabled:opacity-40 text-white font-medium py-2.5 rounded-xl text-[13px] transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Drafting proposal...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-brand-aqua" />
                <span>Generate Proposal</span>
              </>
            )}
          </button>
          </div>
        </div>

        {/* Right Proposal results */}
        <div className="lg:col-span-7 space-y-5">
          {loading && (
            <div className="bg-white border border-brand-mist p-10 rounded-2xl text-center space-y-4">
              <div className="w-10 h-10 mx-auto border-2 border-zinc-200 border-t-brand-ocean rounded-full animate-spin" />
              <div>
                <h4 className="text-sm font-semibold text-brand-navy">Engineering your pitch</h4>
                <p className="text-xs text-zinc-500 mt-1">Crafting opening hooks and matching relevant project proof...</p>
              </div>
            </div>
          )}

          {!loading && !proposal && (
            <div className="border border-dashed border-brand-sand rounded-2xl p-12 text-center bg-white/60">
              <Zap className="w-8 h-8 text-zinc-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-zinc-800">No proposal generated yet</h4>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto mt-1 leading-relaxed">
                Paste an Upwork brief or Fiverr inquiry in the form to generate a tailored pitch.
              </p>
            </div>
          )}

          {!loading && proposal && (
            <div className="space-y-5">
              {/* Proposal Document Body */}
              <div className="bg-white border border-brand-mist rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
                {/* Header Actions */}
                <div className="px-5 py-3.5 border-b border-brand-mist bg-zinc-50/70 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-brand-navy" />
                    <span className="text-xs font-semibold text-zinc-800">
                      {platform} Proposal Pitch
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={copyToClipboard}
                      className="px-2.5 py-1.5 text-zinc-600 hover:text-brand-navy rounded-lg hover:bg-zinc-200/60 transition-colors flex items-center gap-1.5 text-xs font-medium"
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
                      onClick={downloadProposal}
                      className="px-2.5 py-1.5 text-zinc-600 hover:text-brand-navy rounded-lg hover:bg-zinc-200/60 transition-colors flex items-center gap-1.5 text-xs font-medium"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {/* Hook callout */}
                  <div className="bg-brand-ocean-soft border border-brand-ocean/25 p-4 rounded-xl">
                    <span className="text-[11px] text-brand-ocean-hover font-semibold block mb-1">
                      Opening Hook
                    </span>
                    <p className="text-xs text-zinc-800 italic leading-relaxed">
                      "{proposal.hook}"
                    </p>
                  </div>

                  {/* Proposal Text box */}
                  <div className="text-xs text-zinc-800 leading-relaxed font-mono whitespace-pre-line border border-brand-mist p-5 rounded-xl bg-zinc-50/50">
                    {proposal.proposalText}
                  </div>
                </div>
              </div>

              {/* Custom Screening Questions */}
              {proposal.questions && proposal.questions.length > 0 && (
                <div className="bg-white border border-brand-mist p-5 rounded-2xl space-y-3">
                  <h5 className="text-xs font-semibold text-brand-navy flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-brand-aqua" />
                    <span>Screening Questions to Ask</span>
                  </h5>
                  <ul className="space-y-2 pl-4 list-decimal text-xs text-zinc-600 leading-relaxed">
                    {proposal.questions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Bidding tips */}
              {proposal.strategyTips && proposal.strategyTips.length > 0 && (
                <div className="bg-white border border-brand-mist p-5 rounded-2xl space-y-3">
                  <h5 className="text-xs font-semibold text-brand-navy flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-brand-ocean" />
                    <span>Strategy Tips for {platform}</span>
                  </h5>
                  <ul className="space-y-2 pl-4 list-disc text-xs text-zinc-600 leading-relaxed">
                    {proposal.strategyTips.map((tip, idx) => (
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
