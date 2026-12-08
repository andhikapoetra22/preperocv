import React, { useState, useMemo } from "react";
import { CV } from "../types";
import { 
  Plus, Copy, Trash2, Calendar, Award, Briefcase, FileText, ChevronRight, Sparkles,
  AlertTriangle, ArrowUpRight, Send, Mic, ClipboardList, Upload
} from "lucide-react";
import { createNewEmptyCV } from "../utils/defaultCV";
import ResumeScraper from "./ResumeScraper";

interface DashboardProps {
  cvList: CV[];
  activeCVId: string | null;
  onSelectCV: (id: string) => void;
  onAddCV: (cv: CV) => void;
  onDuplicateCV: (cv: CV) => void;
  onDeleteCV: (id: string) => void;
  onNavigateToTab: (tab: string) => void;
  isSupabaseSetup?: boolean;
  supabaseSession?: any;
  authLoading?: boolean;
  syncStatus?: "idle" | "syncing" | "success" | "error";
  onGoogleLogin?: () => void;
  onLogout?: () => void;
}

export default function Dashboard({
  cvList,
  activeCVId,
  onSelectCV,
  onAddCV,
  onDuplicateCV,
  onDeleteCV,
  onNavigateToTab
}: DashboardProps) {

  const [showScraper, setShowScraper] = React.useState<boolean>(false);
  const [cvToDelete, setCvToDelete] = useState<CV | null>(null);

  const activeCV = useMemo(
    () => cvList.find((c) => c.id === activeCVId) || cvList[0] || null,
    [cvList, activeCVId]
  );

  const trackedJobsStats = useMemo(() => {
    try {
      const raw = localStorage.getItem("prepero_tracked_jobs");
      if (!raw) return { total: 0, interviews: 0 };
      const parsed = JSON.parse(raw) as { status?: string }[];
      return {
        total: parsed.length,
        interviews: parsed.filter((j) =>
          ["HR Interview", "Technical Interview", "User Interview"].includes(j.status || "")
        ).length
      };
    } catch {
      return { total: 0, interviews: 0 };
    }
  }, []);

  const activeSkillsCount = useMemo(
    () => activeCV?.skills?.reduce((acc, cat) => acc + (cat.items?.length || 0), 0) || 0,
    [activeCV]
  );

  const completenessScore = useMemo(() => {
    if (!activeCV) return 0;
    let score = 0;
    if (activeCV.personalData?.fullName && activeCV.personalData?.email) score += 25;
    if (activeCV.summary && activeCV.summary.trim().length > 20) score += 20;
    if (activeCV.experience && activeCV.experience.length > 0) score += 25;
    if (activeCV.education && activeCV.education.length > 0) score += 15;
    if (activeSkillsCount > 0) score += 15;
    return score;
  }, [activeCV, activeSkillsCount]);

  const handleCreateNew = () => {
    const empty = createNewEmptyCV();
    onAddCV(empty);
  };

  const handleScrapedCV = (parsedCV: CV) => {
    onAddCV(parsedCV);
    setShowScraper(false);
    onNavigateToTab("editor");
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric'
      });
    } catch {
      return isoStr;
    }
  };

  const quickTools = [
    {
      id: "tailor",
      title: "AI CV Matching",
      desc: "Score ATS fit & inject missing keywords",
      icon: Sparkles
    },
    {
      id: "cover-letter",
      title: "Cover Letters",
      desc: "Generate industry-tailored pitches",
      icon: Send
    },
    {
      id: "proposals",
      title: "Upwork Proposals",
      desc: "Draft high-conversion freelance bids",
      icon: Briefcase
    },
    {
      id: "interview",
      title: "Mock Interviews",
      desc: "Rehearse role-specific Q&A live",
      icon: Mic
    }
  ];

  return (
    <div className="space-y-6">
      {/* SaaS Page Header & Primary Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-mist">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-brand-navy">
            Workspace Overview
          </h2>
          <p className="text-xs text-zinc-500">
            Manage resume versions, monitor ATS readiness, and launch career tools.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowScraper(!showScraper)}
            className="bg-white hover:bg-zinc-50 text-brand-navy font-medium px-3.5 py-2 rounded-lg text-xs transition-colors inline-flex items-center gap-1.5 border border-[#dce0e6]"
          >
            <Upload className="w-3.5 h-3.5 text-brand-ocean" />
            <span>Import CV</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateToTab("tailor")}
            className="bg-white hover:bg-zinc-50 text-brand-navy font-medium px-3.5 py-2 rounded-lg text-xs transition-colors inline-flex items-center gap-1.5 border border-[#dce0e6]"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-ocean" />
            <span>Match Job</span>
          </button>
          <button
            type="button"
            onClick={handleCreateNew}
            className="bg-brand-navy hover:bg-brand-navy-hover text-white font-medium px-3.5 py-2 rounded-lg text-xs transition-colors inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Resume</span>
          </button>
        </div>
      </div>

      {/* 4-Column SaaS KPI Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Resume Versions */}
        <div className="bg-white border border-brand-mist rounded-xl p-5 shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Resume Versions</span>
            <div className="w-7 h-7 rounded-lg bg-brand-ocean-soft flex items-center justify-center text-brand-ocean">
              <FileText className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-brand-navy tabular-nums tracking-tight">
              {cvList.length}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1 truncate">
              Active: <span className="text-zinc-600 font-medium">{activeCV?.name || "None"}</span>
            </p>
          </div>
        </div>

        {/* Metric 2: Profile Completeness */}
        <div className="bg-white border border-brand-mist rounded-xl p-5 shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Profile Readiness</span>
            <span className="text-[11px] font-semibold text-brand-ocean bg-brand-ocean-soft px-2 py-0.5 rounded-full tabular-nums">
              {completenessScore}%
            </span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-1.5 bg-brand-mist rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-ocean rounded-full transition-all duration-300"
                style={{ width: `${completenessScore}%` }}
              />
            </div>
            <p className="text-[11px] text-zinc-400">
              {completenessScore >= 85 ? "Ready for ATS applications" : "Add more details in Architect"}
            </p>
          </div>
        </div>

        {/* Metric 3: ATS Keywords */}
        <div className="bg-white border border-brand-mist rounded-xl p-5 shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">ATS Keywords</span>
            <div className="w-7 h-7 rounded-lg bg-brand-aqua-soft flex items-center justify-center text-[#257f82]">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-brand-navy tabular-nums tracking-tight">
              {activeSkillsCount}
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              Across {activeCV?.experience?.length || 0} listed work roles
            </p>
          </div>
        </div>

        {/* Metric 4: Job Pipeline */}
        <button
          type="button"
          onClick={() => onNavigateToTab("tracker")}
          className="text-left bg-white border border-brand-mist hover:border-brand-ocean/40 rounded-xl p-5 shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-3 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Job Pipeline</span>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-brand-ocean transition-colors" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-brand-navy tabular-nums tracking-tight">
                {trackedJobsStats.total}
              </span>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-1.5 py-0.5 rounded-md tabular-nums">
                {trackedJobsStats.interviews} interviews
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">View application tracker</p>
          </div>
        </button>
      </div>

      {showScraper && (
        <div>
          <ResumeScraper 
            onParsed={handleScrapedCV} 
            onCancel={() => setShowScraper(false)} 
          />
        </div>
      )}

      {/* Quick Launch SaaS Tools Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {quickTools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onNavigateToTab(tool.id)}
              className="group bg-white border border-brand-mist hover:border-brand-ocean/40 rounded-xl p-4 text-left transition-all shadow-[0_1px_2px_rgba(1,12,30,0.02)] flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-brand-canvas border border-brand-mist flex items-center justify-center text-brand-ocean shrink-0 group-hover:bg-brand-ocean-soft transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-brand-navy truncate">{tool.title}</div>
                  <div className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">{tool.desc}</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-brand-ocean shrink-0 mt-1 transition-colors" />
            </button>
          );
        })}
      </div>

      {/* Framed SaaS Panel: Resume Versions */}
      <div className="bg-white border border-brand-mist rounded-xl shadow-[0_1px_2px_rgba(1,12,30,0.03)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-brand-mist bg-[#fbfcfd] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-brand-ocean" />
            <h3 className="text-xs font-semibold text-brand-navy">Resume Versions</h3>
          </div>
          <span className="text-[11px] text-zinc-500 font-medium tabular-nums">
            {cvList.length} {cvList.length === 1 ? "profile" : "profiles"}
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cvList.map((cv) => {
            const isActive = cv.id === activeCVId;
            const expCount = cv.experience?.length || 0;
            const skillCount = cv.skills?.reduce((acc, cat) => acc + (cat.items?.length || 0), 0) || 0;

            return (
              <div 
                key={cv.id}
                className={`group rounded-xl border p-4.5 transition-all duration-150 relative flex flex-col justify-between bg-white ${
                  isActive 
                    ? "border-brand-ocean/50 ring-1 ring-brand-ocean/15" 
                    : "border-brand-mist hover:border-brand-sand"
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-[13px] text-brand-navy group-hover:text-brand-ocean transition-colors truncate" title={cv.name}>
                        {cv.name || "Untitled Profile"}
                      </h4>
                      <span className="text-[11px] text-zinc-500 block mt-0.5 truncate">
                        {cv.personalData?.jobTitle || "No target job title"}
                      </span>
                    </div>
                    {isActive && (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                    {cv.summary || "No professional summary added yet."}
                  </p>

                  <div className="flex items-center gap-4 pt-3 border-t border-brand-mist/70 text-[11px] text-zinc-500 font-medium tabular-nums">
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{expCount} {expCount === 1 ? "role" : "roles"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{skillCount} keywords</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-brand-mist/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 min-w-0 truncate tabular-nums">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span className="truncate">{formatDate(cv.updatedAt)}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDuplicateCV(cv)}
                      className="p-1.5 text-zinc-400 hover:text-brand-navy rounded-lg hover:bg-brand-mist/60 transition-colors"
                      title="Duplicate this version"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setCvToDelete(cv)}
                      disabled={cvList.length <= 1}
                      className="p-1.5 text-zinc-400 hover:text-rose-600 disabled:opacity-30 disabled:hover:text-zinc-400 disabled:hover:bg-transparent rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete this version"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectCV(cv.id)}
                      className={`ml-1 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 shrink-0 ${
                        isActive
                          ? "bg-brand-ocean-soft hover:bg-brand-ocean/15 text-brand-navy"
                          : "bg-brand-navy hover:bg-brand-navy-hover text-white"
                      }`}
                    >
                      <span>{isActive ? "Open" : "Select"}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {cvToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-brand-navy/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => setCvToDelete(null)}
          />
          
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-brand-mist space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-rose-50 border border-rose-200/70 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4.5 h-4.5 text-rose-600" />
              </div>
              <h3 className="text-base font-semibold text-brand-navy">Delete resume version?</h3>
            </div>
            
            <div className="space-y-1.5">
              <p className="text-sm text-zinc-600 leading-relaxed">
                Are you sure you want to permanently delete <strong className="font-semibold text-brand-navy">"{cvToDelete.name || "Untitled Profile"}"</strong>?
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                This action cannot be undone. All edits and optimizations saved to this profile will be lost.
              </p>
            </div>
            
            <div className="flex gap-2.5 justify-end pt-2">
              <button
                type="button"
                onClick={() => setCvToDelete(null)}
                className="bg-white hover:bg-zinc-50 text-zinc-700 border border-[#dce0e6] font-medium px-4 py-2 rounded-lg text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCV(cvToDelete.id);
                  setCvToDelete(null);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-lg text-xs transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Version</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
