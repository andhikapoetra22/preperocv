import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Briefcase, Calendar, MapPin, Link2, Plus, Search, LayoutGrid, Table, 
  Trash2, Edit2, ArrowRight, ExternalLink, Filter, CheckCircle, Clock, 
  Sparkles, AlertCircle, Building, Check, FileText, ChevronRight, X 
} from "lucide-react";
import { TrackedJob, JobType, WorkArrangement, JobStatus } from "../types";
import { useLanguage } from "../lib/i18n";

interface JobTrackerProps {
  onPracticeInterview: (position: string, company: string, notes?: string) => void;
}

const STATUS_COLUMNS: { id: JobStatus; name: string; color: string; bg: string; border: string }[] = [
  { id: "No Update", name: "No Update", color: "text-zinc-700", bg: "bg-brand-mist/75", border: "border-zinc-200" },
  { id: "Applied", name: "Applied", color: "text-brand-ocean", bg: "bg-brand-ocean-soft", border: "border-brand-ocean/25" },
  { id: "HR Interview", name: "HR Interview", color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200/80" },
  { id: "Technical Interview", name: "Technical Interview", color: "text-[#257f82]", bg: "bg-brand-aqua-soft", border: "border-brand-aqua/40" },
  { id: "User Interview", name: "User Interview", color: "text-cyan-700", bg: "bg-cyan-50", border: "border-cyan-200/80" },
  { id: "Offering", name: "Offering", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200/80" },
  { id: "Rejected", name: "Rejected", color: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200/80" }
];

const JOB_TYPES: JobType[] = ["Full-Time", "Part-Time", "Freelance", "Internship"];
const WORK_ARRANGEMENTS: WorkArrangement[] = ["WFO", "WFH", "Hybrid", "Remote"];

export default function JobTracker({ onPracticeInterview }: JobTrackerProps) {
  const { t } = useLanguage();
  const [jobs, setJobs] = useState<TrackedJob[]>([]);
  const [viewMode, setViewMode] = useState<"board" | "table">("table");
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null);
  
  // Search and Filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("All");
  const [filterArrangement, setFilterArrangement] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<TrackedJob | null>(null);

  // Form states
  const [formCompany, setFormCompany] = useState("");
  const [formPosition, setFormPosition] = useState("");
  const [formDateApply, setFormDateApply] = useState(() => new Date().toISOString().split("T")[0]);
  const [formPortal, setFormPortal] = useState("");
  const [formPortalLink, setFormPortalLink] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formJobType, setFormJobType] = useState<JobType>("Full-Time");
  const [formArrangement, setFormArrangement] = useState<WorkArrangement>("Remote");
  const [formStatus, setFormStatus] = useState<JobStatus>("No Update");
  const [formNotes, setFormNotes] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedJobs = localStorage.getItem("prepero_tracked_jobs");
      if (storedJobs) {
        setJobs(JSON.parse(storedJobs));
      } else {
        // Seed initial data so user can see it right away
        const seedJobs: TrackedJob[] = [
          {
            id: "seed-1",
            companyName: "Google",
            jobPosition: "Senior React Engineer",
            dateApply: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            jobPortalUsed: "LinkedIn",
            location: "Mountain View, CA",
            jobType: "Full-Time",
            workArrangement: "Hybrid",
            status: "HR Interview",
            portalLink: "https://careers.google.com",
            notes: "Initial phone screen scheduled. Focus heavily on system design and past React performance optimizations."
          },
          {
            id: "seed-2",
            companyName: "Stripe",
            jobPosition: "Fullstack Developer",
            dateApply: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            jobPortalUsed: "Indeed",
            location: "Remote (USA)",
            jobType: "Full-Time",
            workArrangement: "Remote",
            status: "Applied",
            portalLink: "https://stripe.com/jobs",
            notes: "Applied using the customized CV. Let's practice with payment system API scenarios."
          },
          {
            id: "seed-3",
            companyName: "Upwork Client",
            jobPosition: "Next.js & Tailwind Specialist",
            dateApply: new Date().toISOString().split("T")[0],
            jobPortalUsed: "Upwork",
            location: "Singapore",
            jobType: "Freelance",
            workArrangement: "Remote",
            status: "Offering",
            portalLink: "https://upwork.com",
            notes: "Sent proposal via Prepero's Upwork generator. Received an offer for a 3-month contract!"
          }
        ];
        setJobs(seedJobs);
        localStorage.setItem("prepero_tracked_jobs", JSON.stringify(seedJobs));
      }
    } catch (err) {
      console.error("Failed to load tracked jobs", err);
    }
  }, []);

  // Save to local storage on update
  const saveJobs = (updatedJobs: TrackedJob[]) => {
    setJobs(updatedJobs);
    try {
      localStorage.setItem("prepero_tracked_jobs", JSON.stringify(updatedJobs));
    } catch (err) {
      console.error("Failed to save jobs to local storage", err);
    }
  };

  const openAddModal = () => {
    setEditingJob(null);
    setFormCompany("");
    setFormPosition("");
    setFormDateApply(new Date().toISOString().split("T")[0]);
    setFormPortal("");
    setFormPortalLink("");
    setFormLocation("");
    setFormJobType("Full-Time");
    setFormArrangement("Remote");
    setFormStatus("No Update");
    setFormNotes("");
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (job: TrackedJob) => {
    setEditingJob(job);
    setFormCompany(job.companyName);
    setFormPosition(job.jobPosition);
    setFormDateApply(job.dateApply);
    setFormPortal(job.jobPortalUsed);
    setFormPortalLink(job.portalLink);
    setFormLocation(job.location);
    setFormJobType(job.jobType);
    setFormArrangement(job.workArrangement);
    setFormStatus(job.status);
    setFormNotes(job.notes || "");
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteJob = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingJobId(id);
  };

  const confirmDeleteJob = () => {
    if (deletingJobId) {
      const filtered = jobs.filter(j => j.id !== deletingJobId);
      saveJobs(filtered);
      setDeletingJobId(null);
    }
  };

  const handleQuickStatusChange = (id: string, newStatus: JobStatus) => {
    const updated = jobs.map(j => j.id === id ? { ...j, status: newStatus } : j);
    saveJobs(updated);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formCompany.trim()) errors.company = "Company name is required";
    if (!formPosition.trim()) errors.position = "Job position / title is required";
    if (!formDateApply) errors.dateApply = "Date applied is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (editingJob) {
      // Edit existing job
      const updated = jobs.map(j => j.id === editingJob.id ? {
        ...j,
        companyName: formCompany.trim(),
        jobPosition: formPosition.trim(),
        dateApply: formDateApply,
        jobPortalUsed: formPortal.trim() || "Direct",
        portalLink: formPortalLink.trim(),
        location: formLocation.trim() || "Remote",
        jobType: formJobType,
        workArrangement: formArrangement,
        status: formStatus,
        notes: formNotes.trim()
      } : j);
      saveJobs(updated);
    } else {
      // Add new job
      const newJob: TrackedJob = {
        id: "job-" + Date.now(),
        companyName: formCompany.trim(),
        jobPosition: formPosition.trim(),
        dateApply: formDateApply,
        jobPortalUsed: formPortal.trim() || "Direct",
        portalLink: formPortalLink.trim(),
        location: formLocation.trim() || "Remote",
        jobType: formJobType,
        workArrangement: formArrangement,
        status: formStatus,
        notes: formNotes.trim()
      };
      saveJobs([newJob, ...jobs]);
    }

    setIsModalOpen(false);
  };

  // Filter computation
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.jobPosition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.notes && job.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = filterType === "All" || job.jobType === filterType;
    const matchesArrangement = filterArrangement === "All" || job.workArrangement === filterArrangement;
    const matchesStatus = filterStatus === "All" || job.status === filterStatus;

    return matchesSearch && matchesType && matchesArrangement && matchesStatus;
  });

  // Stats computation
  const stats = {
    total: jobs.length,
    activeInterviews: jobs.filter(j => ["HR Interview", "Technical Interview", "User Interview"].includes(j.status)).length,
    offers: jobs.filter(j => j.status === "Offering").length,
    rejected: jobs.filter(j => j.status === "Rejected").length
  };

  const activeRate = stats.total > 0 ? Math.round(((stats.total - stats.rejected) / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* SaaS Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-mist">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-semibold text-brand-navy tracking-[-0.02em]">
            {t("tracker.title")}
          </h2>
          <p className="text-xs text-zinc-500">
            {t("tracker.subtitle")}
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-brand-navy hover:bg-brand-navy-hover text-white font-medium text-xs rounded-lg transition-colors shrink-0 self-start sm:self-auto shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t("tracker.addApp")}</span>
        </button>
      </div>

      {/* SaaS KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-brand-mist shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">{t("tracker.totalTracked")}</span>
            <div className="w-7 h-7 bg-brand-ocean-soft text-brand-ocean rounded-lg flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-semibold text-brand-navy tabular-nums tracking-tight">{stats.total}</h3>
        </div>

        <div className="bg-white p-5 rounded-xl border border-brand-mist shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">{t("tracker.activeInterviews")}</span>
            <div className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-semibold text-brand-navy tabular-nums tracking-tight">{stats.activeInterviews}</h3>
        </div>

        <div className="bg-white p-5 rounded-xl border border-brand-mist shadow-[0_1px_2px_rgba(1,12,30,0.03)] flex flex-col justify-between space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">{t("tracker.offersReceived")}</span>
            <div className="w-7 h-7 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-semibold text-brand-navy tabular-nums tracking-tight">{stats.offers}</h3>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div className="bg-white p-4 rounded-2xl border border-brand-mist shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder={t("tracker.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-50/70 border border-zinc-200 rounded-xl text-xs text-zinc-800 placeholder:text-zinc-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-ocean/15 focus:border-brand-ocean transition-all"
            />
          </div>

          {/* View Toggles */}
          <div className="flex items-center gap-1 bg-brand-mist/75 rounded-xl p-1 shrink-0 self-end md:self-auto">
            <button
              onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === "board"
                  ? "bg-white text-brand-navy shadow-2xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t("tracker.board")}</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === "table"
                  ? "bg-white text-brand-navy shadow-2xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>{t("tracker.table")}</span>
            </button>
          </div>
        </div>

        {/* Quick Filter dropdowns */}
        <div className="flex flex-wrap gap-2 items-center pt-3 border-t border-zinc-100">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>{t("tracker.filters")}</span>
          </div>

          <div className="flex gap-2 flex-wrap text-xs">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-700 focus:outline-hidden focus:border-brand-ocean"
            >
              <option value="All">{t("tracker.allStatuses")}</option>
              {STATUS_COLUMNS.map(col => (
                <option key={col.id} value={col.id}>{col.name}</option>
              ))}
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-700 focus:outline-hidden focus:border-brand-ocean"
            >
              <option value="All">{t("tracker.allTypes")}</option>
              {JOB_TYPES.map(tp => (
                <option key={tp} value={tp}>{tp}</option>
              ))}
            </select>

            <select
              value={filterArrangement}
              onChange={(e) => setFilterArrangement(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-700 focus:outline-hidden focus:border-brand-ocean"
            >
              <option value="All">{t("tracker.allArrangements")}</option>
              {WORK_ARRANGEMENTS.map(wa => (
                <option key={wa} value={wa}>{wa}</option>
              ))}
            </select>

            {(searchQuery || filterStatus !== "All" || filterType !== "All" || filterArrangement !== "All") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setFilterStatus("All");
                  setFilterType("All");
                  setFilterArrangement("All");
                }}
                className="text-xs text-brand-ocean hover:text-brand-ocean-hover font-medium px-2 py-1"
              >
                {t("tracker.reset")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Board View */}
      {viewMode === "board" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7 gap-4 items-start">
          {STATUS_COLUMNS.map((column) => {
            const columnJobs = filteredJobs.filter(j => j.status === column.id);
            return (
              <div 
                key={column.id} 
                className={`flex flex-col rounded-xl border p-3 min-h-[350px] transition-all bg-slate-100/50 border-slate-200`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/80">
                  <span className={`text-xs font-bold ${column.color}`}>{column.name}</span>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-200/70 px-2 py-0.5 rounded-full">
                    {columnJobs.length}
                  </span>
                </div>

                {/* Column cards container */}
                <div className="space-y-2.5 overflow-y-auto max-h-[500px] flex-1 pr-0.5">
                  {columnJobs.length === 0 ? (
                    <div className="h-24 flex items-center justify-center border border-dashed border-slate-200 rounded-lg text-[10px] text-slate-400 font-medium italic text-center p-2 select-none">
                      No applications
                    </div>
                  ) : (
                    columnJobs.map((job) => (
                      <div
                        key={job.id}
                        onClick={() => openEditModal(job)}
                        className="bg-white border border-slate-200/80 p-3.5 rounded-xl shadow-xs hover:shadow-md hover:border-zinc-200 transition-all cursor-pointer group space-y-2 relative"
                      >
                        {/* Title and delete */}
                        <div className="flex items-start justify-between gap-1">
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-extrabold text-slate-800 group-hover:text-brand-navy transition-colors line-clamp-1">{job.jobPosition}</h4>
                            <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                              <Building className="w-3 h-3 shrink-0" />
                              <span>{job.companyName}</span>
                            </p>
                          </div>
                          <button
                            onClick={(e) => handleDeleteJob(job.id, e)}
                            className="text-slate-400 hover:text-brand-navy p-0.5 rounded hover:bg-zinc-50 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Location and Portal details */}
                        <div className="flex flex-wrap gap-1 text-[9px] text-slate-400 font-semibold">
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5 shrink-0" />
                            <span>{job.location}</span>
                          </span>
                          <span>•</span>
                          <span>{job.jobPortalUsed}</span>
                        </div>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-1 pt-1">
                          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/50">
                            {job.jobType}
                          </span>
                          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-zinc-50 text-brand-navy border border-zinc-200">
                            {job.workArrangement}
                          </span>
                        </div>

                        {/* Direct Practice Link - Value Addition */}
                        <div className="pt-2 border-t border-slate-100/80 flex items-center justify-between">
                          <span className="text-[9px] text-slate-400 flex items-center gap-1 font-medium">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{job.dateApply}</span>
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onPracticeInterview(job.jobPosition, job.companyName, job.notes);
                            }}
                            className="flex items-center gap-1 px-2 py-1 bg-zinc-50 hover:bg-brand-mist/75 text-brand-navy font-extrabold text-[9px] rounded-lg transition-colors cursor-pointer"
                            title="Practice Mock Interview for this job"
                          >
                            <span>Prep AI</span>
                            <ChevronRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <th className="p-4">{t("tracker.colPosition")}</th>
                  <th className="p-4">{t("tracker.colDate")}</th>
                  <th className="p-4">{t("tracker.colPortal")}</th>
                  <th className="p-4">{t("tracker.colLocation")}</th>
                  <th className="p-4">{t("tracker.colType")}</th>
                  <th className="p-4">{t("tracker.colStatus")}</th>
                  <th className="p-4 text-right">{t("tracker.colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-xs text-slate-400 italic">
                      No matching job applications found. Try resetting filters or adding a new application.
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((job) => {
                    const statusConfig = STATUS_COLUMNS.find(c => c.id === job.status) || STATUS_COLUMNS[0];
                    return (
                      <tr 
                        key={job.id}
                        className="hover:bg-zinc-50/70 transition-colors cursor-pointer group"
                        onClick={() => openEditModal(job)}
                      >
                        <td className="p-4 align-middle">
                          <div className="space-y-0.5">
                            <p className="font-semibold text-brand-navy text-xs">{job.jobPosition}</p>
                            <p className="text-[11px] font-medium text-zinc-500 flex items-center gap-1">
                              <Building className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span>{job.companyName}</span>
                            </p>
                          </div>
                        </td>
                        <td className="p-4 align-middle text-zinc-500 font-medium whitespace-nowrap tabular-nums">
                          {job.dateApply}
                        </td>
                        <td className="p-4 align-middle font-medium text-zinc-600 whitespace-nowrap">
                          {job.portalLink ? (
                            <a 
                              href={job.portalLink}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-brand-navy hover:text-brand-navy hover:underline inline-flex items-center gap-1 shrink-0"
                            >
                              <span>{job.jobPortalUsed}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span>{job.jobPortalUsed}</span>
                          )}
                        </td>
                        <td className="p-4 align-middle text-zinc-500 font-medium whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>{job.location}</span>
                          </div>
                        </td>
                        <td className="p-4 align-middle whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-brand-mist/75 text-zinc-700">
                              {job.jobType}
                            </span>
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-brand-ocean-soft text-brand-ocean">
                              {job.workArrangement}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 align-middle whitespace-nowrap">
                          <span className={`inline-flex items-center whitespace-nowrap text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="p-4 align-middle text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onPracticeInterview(job.jobPosition, job.companyName, job.notes);
                              }}
                              className="px-2.5 py-1.5 bg-brand-mist/75 hover:bg-zinc-200/80 text-zinc-800 font-medium text-[11px] rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                              title="Start AI Mock Interview preparation"
                            >
                              <Sparkles className="w-3 h-3 text-brand-ocean shrink-0" />
                              <span>{t("tracker.practiceAi")}</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(job);
                              }}
                              className="p-1.5 hover:bg-brand-mist/75 text-zinc-400 hover:text-zinc-700 rounded-lg transition-colors"
                              title="Edit application details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteJob(job.id, e)}
                              className="p-1.5 hover:bg-zinc-50 text-zinc-400 hover:text-brand-navy rounded-lg transition-colors"
                              title="Delete application"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-over or Modal Drawer */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            {/* Modal Body card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-200/80 w-full max-w-lg overflow-hidden relative z-10"
            >
              {/* Head strip */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingJob ? "Edit Job Application" : "New Job Application"}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    {editingJob ? "Modify existing tracking details" : "Add a new role to your active job pipeline"}
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form panel body */}
              <form onSubmit={handleFormSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3.5">
                  {/* Position */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Job Position / Title *</label>
                    <input
                      type="text"
                      value={formPosition}
                      onChange={(e) => setFormPosition(e.target.value)}
                      placeholder="e.g. Senior Frontend Dev"
                      className={`w-full p-2.5 bg-slate-50/50 border rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15 ${
                        formErrors.position ? "border-zinc-200 focus:ring-zinc-900/15" : "border-slate-200"
                      }`}
                    />
                    {formErrors.position && <span className="text-[10px] text-brand-navy font-bold">{formErrors.position}</span>}
                  </div>

                  {/* Company */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Company Name *</label>
                    <input
                      type="text"
                      value={formCompany}
                      onChange={(e) => setFormCompany(e.target.value)}
                      placeholder="e.g. Google"
                      className={`w-full p-2.5 bg-slate-50/50 border rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15 ${
                        formErrors.company ? "border-zinc-200 focus:ring-zinc-900/15" : "border-slate-200"
                      }`}
                    />
                    {formErrors.company && <span className="text-[10px] text-brand-navy font-bold">{formErrors.company}</span>}
                  </div>

                  {/* Date Apply */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Date Applied *</label>
                    <input
                      type="date"
                      value={formDateApply}
                      onChange={(e) => setFormDateApply(e.target.value)}
                      className={`w-full p-2.5 bg-slate-50/50 border rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15 ${
                        formErrors.dateApply ? "border-zinc-200 focus:ring-zinc-900/15" : "border-slate-200"
                      }`}
                    />
                    {formErrors.dateApply && <span className="text-[10px] text-brand-navy font-bold">{formErrors.dateApply}</span>}
                  </div>

                  {/* Location */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Location</label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      placeholder="e.g. Jakarta, or Remote"
                      className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15"
                    />
                  </div>

                  {/* Job Portal Used */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Job Portal Used</label>
                    <input
                      type="text"
                      value={formPortal}
                      onChange={(e) => setFormPortal(e.target.value)}
                      placeholder="e.g. LinkedIn, Indeed, etc"
                      className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15"
                    />
                  </div>

                  {/* Portal Link */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Job Link (URL)</label>
                    <input
                      type="url"
                      value={formPortalLink}
                      onChange={(e) => setFormPortalLink(e.target.value)}
                      placeholder="https://..."
                      className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15"
                    />
                  </div>

                  {/* Job Type */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Job Type</label>
                    <select
                      value={formJobType}
                      onChange={(e) => setFormJobType(e.target.value as JobType)}
                      className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15"
                    >
                      {JOB_TYPES.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  {/* Work Arrangement */}
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Work Arrangement</label>
                    <select
                      value={formArrangement}
                      onChange={(e) => setFormArrangement(e.target.value as WorkArrangement)}
                      className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15"
                    >
                      {WORK_ARRANGEMENTS.map(wa => (
                        <option key={wa} value={wa}>{wa}</option>
                      ))}
                    </select>
                  </div>

                  {/* Application Status */}
                  <div className="col-span-2 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Application Status</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {STATUS_COLUMNS.map(col => {
                        const isSelected = formStatus === col.id;
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setFormStatus(col.id)}
                            className={`p-2 rounded-lg border text-[11px] font-semibold text-center transition-colors cursor-pointer ${
                              isSelected 
                                ? "bg-brand-navy border-black text-white shadow-xs" 
                                : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600"
                            }`}
                          >
                            {col.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Notes & Prep point */}
                  <div className="col-span-2 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Notes & Interview Prep Guidelines</label>
                    <textarea
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      placeholder="e.g. Focus on STAR method with projects A & B. Scheduled phone screen on Friday at 3 PM."
                      rows={3}
                      className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-zinc-900/15"
                    />
                  </div>
                </div>

                {/* Actions bottom */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-navy hover:bg-brand-navy text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    {editingJob ? "Save Changes" : "Create Tracker"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingJobId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletingJobId(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-sm w-full p-6 relative z-10 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-zinc-50 text-brand-navy rounded-lg shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-950">Delete Application?</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                    Are you sure you want to remove this job application from your tracker? This action cannot be undone.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingJobId(null)}
                  className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-lg transition-colors cursor-pointer border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteJob}
                  className="px-3.5 py-1.5 bg-brand-navy hover:bg-brand-navy text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
