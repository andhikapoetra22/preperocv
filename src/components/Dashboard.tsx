import React, { useState, useMemo, useEffect } from "react";
import { CV } from "../types";
import {
  Plus, Copy, Trash2, Calendar, Briefcase, FileText, ChevronRight, ScanSearch,
  AlertTriangle, ArrowUpRight, Send, Mic, Upload, Pencil, Check, X
} from "lucide-react";
import { createNewEmptyCV } from "../utils/defaultCV";
import ResumeScraper from "./ResumeScraper";
import { useLanguage } from "../lib/i18n";

interface DashboardProps {
  cvList: CV[];
  activeCVId: string | null;
  onSelectCV: (id: string) => void;
  onAddCV: (cv: CV) => void;
  onDuplicateCV: (cv: CV) => void;
  onDeleteCV: (id: string) => void;
  onRenameCV?: (id: string, newName: string) => void;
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
  onRenameCV,
  onNavigateToTab
}: DashboardProps) {
  const { t, lang } = useLanguage();
  const isId = lang === "id";
  const [showScraper, setShowScraper] = useState<boolean>(false);
  const [cvToDelete, setCvToDelete] = useState<CV | null>(null);
  const [editingCvId, setEditingCvId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");

  useEffect(() => {
    if (!cvToDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCvToDelete(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cvToDelete]);

  const startEditingTitle = (cv: CV) => {
    setEditingCvId(cv.id);
    setEditingName(cv.name || "");
  };

  const commitTitleEdit = (id: string) => {
    if (editingName.trim() && onRenameCV) {
      onRenameCV(id, editingName.trim());
    }
    setEditingCvId(null);
  };

  const cancelTitleEdit = () => {
    setEditingCvId(null);
    setEditingName("");
  };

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

  const activeRolesCount = activeCV?.experience?.length || 0;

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
      return date.toLocaleDateString(isId ? "id-ID" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return isoStr;
    }
  };

  const secondaryTools = [
    { id: "cover-letter", label: t("dash.tool.cover.title"), icon: Send },
    { id: "proposals", label: t("dash.tool.proposals.title"), icon: Briefcase },
    { id: "interview", label: t("dash.tool.interview.title"), icon: Mic }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-mist">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-brand-navy">
            {t("dash.title")}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600">
            {t("dash.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowScraper(!showScraper)}
            className="bg-white hover:bg-brand-canvas text-brand-navy font-medium px-3.5 py-2 min-h-[40px] rounded-lg text-xs transition-colors inline-flex items-center gap-1.5 border border-[#dce0e6]"
          >
            <Upload aria-hidden="true" className="w-3.5 h-3.5 text-brand-ocean" />
            <span>{t("dash.importCv")}</span>
          </button>
          <button
            type="button"
            onClick={handleCreateNew}
            className="bg-brand-navy hover:bg-brand-navy-hover text-white font-semibold px-4 py-2 min-h-[40px] rounded-lg text-xs transition-colors inline-flex items-center gap-1.5"
          >
            <Plus aria-hidden="true" className="w-3.5 h-3.5" />
            <span>{t("dash.newResume")}</span>
          </button>
        </div>
      </div>

      {showScraper && (
        <div>
          <ResumeScraper
            onParsed={handleScrapedCV}
            onCancel={() => setShowScraper(false)}
          />
        </div>
      )}

      {/* Unified Focus Panel: Active CV Spotlight + Pipeline Summary */}
      <section
        aria-label={isId ? "Ringkasan CV Aktif" : "Active Resume Summary"}
        className="bg-white border border-brand-mist rounded-xl overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-brand-mist">
          {/* Left Focal Point: Active Resume Status & Next Actions */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-brand-ocean font-medium">
                  {isId ? "CV AKTIF" : "ACTIVE RESUME"}
                </span>
                <span className="text-xs font-mono font-medium text-brand-navy bg-brand-canvas border border-brand-mist px-2.5 py-0.5 rounded-md tabular-nums">
                  {completenessScore}% {isId ? "siap" : "complete"}
                </span>
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-semibold text-brand-navy truncate">
                  {activeCV?.name || t("app.untitledProfile")}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 truncate mt-0.5">
                  {activeCV?.personalData?.jobTitle || t("dash.noTargetTitle")}
                </p>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="w-full h-1.5 bg-brand-mist rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-ocean rounded-full transition-all duration-300"
                    style={{ width: `${completenessScore}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
                  <span>
                    {completenessScore >= 85 ? t("dash.readyAts") : t("dash.addMoreDetails")}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-600 tabular-nums">
                    {activeRolesCount} {activeRolesCount === 1 ? t("dash.roleSingular") : t("dash.rolePlural")} / {activeSkillsCount} {t("dash.keywords")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigateToTab("editor")}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] bg-brand-navy hover:bg-brand-navy-hover text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <FileText aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{isId ? "Buka Editor CV" : "Edit Resume"}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateToTab("tailor")}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] bg-brand-ocean-soft hover:bg-brand-ocean/15 text-brand-navy border border-brand-ocean/25 text-xs font-semibold rounded-lg transition-colors"
              >
                <ScanSearch aria-hidden="true" className="w-3.5 h-3.5 text-brand-ocean" />
                <span>{isId ? "Audit & Cocokkan ATS" : "Run ATS Audit"}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Job Pipeline + Direct Career Tools */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-brand-mist bg-[#fcfdfe]">
            <button
              type="button"
              onClick={() => onNavigateToTab("tracker")}
              className="p-5 sm:px-6 text-left hover:bg-brand-canvas/80 transition-colors flex items-center justify-between gap-4 group"
            >
              <div className="space-y-1">
                <span className="text-xs font-medium text-zinc-600">{t("dash.kpiPipeline")}</span>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold font-mono text-brand-navy tabular-nums">
                    {trackedJobsStats.total}
                  </span>
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-md tabular-nums">
                    {trackedJobsStats.interviews} {t("dash.interviews")}
                  </span>
                </div>
                <p className="text-xs text-zinc-600">{t("dash.viewTracker")}</p>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="w-4 h-4 text-zinc-500 group-hover:text-brand-ocean shrink-0 transition-colors"
              />
            </button>

            <div className="p-5 sm:px-6 space-y-2.5 flex-1">
              <span className="text-xs font-medium text-zinc-600 block">
                {isId ? "Gunakan CV aktif untuk" : "Use active CV for"}
              </span>
              <div className="flex flex-wrap gap-2">
                {secondaryTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onNavigateToTab(tool.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] bg-white hover:border-brand-ocean/50 border border-brand-mist rounded-lg text-xs font-medium text-brand-navy transition-colors"
                    >
                      <Icon aria-hidden="true" className="w-3.5 h-3.5 text-brand-ocean" />
                      <span>{tool.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace Section: Resume Versions */}
      <section className="bg-white border border-brand-mist rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-brand-mist bg-[#fbfcfd] flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-brand-navy">{t("dash.versionsTitle")}</h2>
          <span className="text-xs font-mono text-zinc-600 tabular-nums">
            {cvList.length} {cvList.length === 1 ? t("dash.profileSingular") : t("dash.profilePlural")}
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cvList.map((cv) => {
            const isActive = cv.id === activeCVId;
            const expCount = cv.experience?.length || 0;
            const skillCount = cv.skills?.reduce((acc, cat) => acc + (cat.items?.length || 0), 0) || 0;

            return (
              <article
                key={cv.id}
                className={`group rounded-xl border p-4.5 transition-colors flex flex-col justify-between bg-white ${
                  isActive
                    ? "border-brand-ocean/60 ring-1 ring-brand-ocean/15"
                    : "border-brand-mist hover:border-brand-sand"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {editingCvId === cv.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            autoFocus
                            aria-label={isId ? "Judul CV" : "Resume title"}
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitTitleEdit(cv.id);
                              if (e.key === "Escape") cancelTitleEdit();
                            }}
                            onBlur={() => commitTitleEdit(cv.id)}
                            className="w-full min-w-0 px-2 py-1 text-sm font-semibold text-brand-navy bg-white border border-brand-ocean rounded-md"
                            placeholder={t("app.untitledProfile")}
                          />
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => commitTitleEdit(cv.id)}
                            aria-label={isId ? "Simpan judul" : "Save title"}
                            className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md shrink-0"
                          >
                            <Check aria-hidden="true" className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={cancelTitleEdit}
                            aria-label={isId ? "Batal" : "Cancel"}
                            className="p-1.5 text-zinc-600 hover:text-brand-navy hover:bg-brand-mist/60 rounded-md shrink-0"
                          >
                            <X aria-hidden="true" className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h3
                            onDoubleClick={() => startEditingTitle(cv)}
                            className="font-semibold text-sm text-brand-navy truncate cursor-text"
                            title={cv.name}
                          >
                            {cv.name || t("app.untitledProfile")}
                          </h3>
                          <button
                            type="button"
                            onClick={() => startEditingTitle(cv)}
                            aria-label={isId ? `Ubah judul ${cv.name}` : `Rename ${cv.name}`}
                            className="p-1 text-zinc-500 hover:text-brand-ocean hover:bg-brand-ocean-soft rounded-md transition-colors shrink-0"
                            title={isId ? "Ubah judul CV" : "Rename CV"}
                          >
                            <Pencil aria-hidden="true" className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                      <span className="text-xs text-zinc-600 block mt-0.5 truncate">
                        {cv.personalData?.jobTitle || t("dash.noTargetTitle")}
                      </span>
                    </div>

                    {isActive && editingCvId !== cv.id && (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        {t("app.active")}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                    {cv.summary || t("dash.noSummary")}
                  </p>

                  <div className="flex items-center gap-4 pt-3 border-t border-brand-mist/80 text-xs font-mono text-zinc-600 tabular-nums">
                    <span>
                      {expCount} {expCount === 1 ? t("dash.roleSingular") : t("dash.rolePlural")}
                    </span>
                    <span aria-hidden="true" className="text-brand-sand">/</span>
                    <span>
                      {skillCount} {t("dash.keywords")}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-brand-mist/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600 min-w-0 truncate tabular-nums">
                    <Calendar aria-hidden="true" className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span className="truncate">{formatDate(cv.updatedAt)}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onDuplicateCV(cv)}
                      aria-label={isId ? `Duplikasi ${cv.name}` : `Duplicate ${cv.name}`}
                      className="p-2 text-zinc-600 hover:text-brand-navy rounded-lg hover:bg-brand-mist/60 transition-colors"
                      title={isId ? "Duplikasi" : "Duplicate"}
                    >
                      <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setCvToDelete(cv)}
                      disabled={cvList.length <= 1}
                      aria-label={isId ? `Hapus ${cv.name}` : `Delete ${cv.name}`}
                      className="p-2 text-zinc-600 hover:text-rose-700 disabled:opacity-35 disabled:hover:text-zinc-600 disabled:hover:bg-transparent rounded-lg hover:bg-rose-50 transition-colors"
                      title={isId ? "Hapus" : "Delete"}
                    >
                      <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => (isActive ? onNavigateToTab("editor") : onSelectCV(cv.id))}
                      className={`ml-1 text-xs font-semibold px-3 py-1.5 min-h-[36px] rounded-lg transition-colors inline-flex items-center gap-1 shrink-0 ${
                        isActive
                          ? "bg-brand-ocean-soft hover:bg-brand-ocean/15 text-brand-navy"
                          : "bg-brand-navy hover:bg-brand-navy-hover text-white"
                      }`}
                    >
                      <span>{isActive ? t("dash.open") : t("dash.select")}</span>
                      <ChevronRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {cvToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-cv-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-brand-navy/40"
            onClick={() => setCvToDelete(null)}
          />

          <div className="relative bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-brand-mist space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200/80 flex items-center justify-center shrink-0">
                <AlertTriangle aria-hidden="true" className="w-4 h-4 text-rose-700" />
              </div>
              <h3 id="delete-cv-title" className="text-base font-semibold text-brand-navy">
                {t("dash.deleteTitle")}
              </h3>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm text-zinc-700 leading-relaxed">
                {t("dash.deleteConfirm")}{" "}
                <strong className="font-semibold text-brand-navy">
                  "{cvToDelete.name || t("app.untitledProfile")}"
                </strong>
                ?
              </p>
              <p className="text-xs text-zinc-600 leading-relaxed">
                {t("dash.deleteWarn")}
              </p>
            </div>

            <div className="flex gap-2.5 justify-end pt-2">
              <button
                type="button"
                onClick={() => setCvToDelete(null)}
                className="bg-white hover:bg-brand-canvas text-zinc-700 border border-[#dce0e6] font-medium px-4 py-2 min-h-[40px] rounded-lg text-xs transition-colors"
              >
                {t("dash.cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCV(cvToDelete.id);
                  setCvToDelete(null);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-2 min-h-[40px] rounded-lg text-xs transition-colors inline-flex items-center gap-1.5"
              >
                <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{t("dash.deleteBtn")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
