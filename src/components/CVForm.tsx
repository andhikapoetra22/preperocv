import React, { useState } from "react";
import { CV, WorkExperience, Education, SkillCategory, Project, Certification, Language, OrganizationalExperience } from "../types";
import { 
  Plus, Trash2, Briefcase, GraduationCap, Code, User, Globe, Award, Trophy, Users, SlidersHorizontal, ArrowUp, ArrowDown,
  ChevronDown, ChevronUp, Check, Sparkles, PlusCircle, ExternalLink, ClipboardCheck, AlertTriangle
} from "lucide-react";
import ResumeScraper from "./ResumeScraper";
import { useLanguage } from "../lib/i18n";

interface CVFormProps {
  cv: CV;
  onChange: (updatedCV: CV) => void;
}

export default function CVForm({ cv, onChange }: CVFormProps) {
  const { t, lang } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>("personal");
  const [showScraper, setShowScraper] = useState<boolean>(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState<boolean>(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const handleGenerateAISummary = async () => {
    if (!cv.experience || cv.experience.length === 0) return;
    setIsGeneratingSummary(true);
    setSummaryError(null);
    try {
      const response = await fetch("/api/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experiences: cv.experience,
          jobTitle: cv.personalData?.jobTitle
        })
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        throw new Error(errorJson.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      updateSummary(data.summary);
    } catch (err: any) {
      console.error(err);
      setSummaryError(err.message || "Failed to generate AI summary. Please fill in your Work Experience first.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const updatePersonalData = (field: string, value: any) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      personalData: {
        ...cv.personalData,
        [field]: value
      }
    });
  };

  const addCustomContactField = () => {
    const existing = cv.personalData?.customFields || [];
    updatePersonalData("customFields", [
      ...existing,
      { id: Math.random().toString(36).substring(2, 9), label: "", value: "" }
    ]);
  };

  const updateCustomContactField = (id: string, key: "label" | "value", value: string) => {
    const existing = cv.personalData?.customFields || [];
    updatePersonalData(
      "customFields",
      existing.map((f) => (f.id === id ? { ...f, [key]: value } : f))
    );
  };

  const deleteCustomContactField = (id: string) => {
    const existing = cv.personalData?.customFields || [];
    updatePersonalData(
      "customFields",
      existing.filter((f) => f.id !== id)
    );
  };

  const updateSummary = (value: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      summary: value
    });
  };

  // Work Experience Handlers
  const addExperience = () => {
    const newExp: WorkExperience = {
      id: Math.random().toString(36).substring(2, 9),
      role: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      bullets: [""]
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      experience: [...cv.experience, newExp]
    });
  };

  const updateExperience = (index: number, field: keyof WorkExperience, value: any) => {
    const updated = [...cv.experience];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      experience: updated
    });
  };

  const deleteExperience = (id: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      experience: cv.experience.filter(exp => exp.id !== id)
    });
  };

  const addExperienceBullet = (expIndex: number) => {
    const updated = [...cv.experience];
    updated[expIndex].bullets = [...updated[expIndex].bullets, ""];
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      experience: updated
    });
  };

  const updateExperienceBullet = (expIndex: number, bulletIndex: number, value: string) => {
    const updated = [...cv.experience];
    const bullets = [...updated[expIndex].bullets];
    bullets[bulletIndex] = value;
    updated[expIndex].bullets = bullets;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      experience: updated
    });
  };

  const deleteExperienceBullet = (expIndex: number, bulletIndex: number) => {
    const updated = [...cv.experience];
    updated[expIndex].bullets = updated[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      experience: updated
    });
  };

  // Education Handlers
  const addEducation = () => {
    const newEdu: Education = {
      id: Math.random().toString(36).substring(2, 9),
      degree: "",
      school: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      gpaOrDetails: ""
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      education: [...cv.education, newEdu]
    });
  };

  const updateEducation = (index: number, field: keyof Education, value: any) => {
    const updated = [...cv.education];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      education: updated
    });
  };

  const deleteEducation = (id: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      education: cv.education.filter(edu => edu.id !== id)
    });
  };

  // Skills Handlers
  const addSkillCategory = () => {
    const newSkill: SkillCategory = {
      id: Math.random().toString(36).substring(2, 9),
      category: "",
      items: [""]
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      skills: [...cv.skills, newSkill]
    });
  };

  const updateSkillCategoryName = (index: number, name: string) => {
    const updated = [...cv.skills];
    updated[index].category = name;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      skills: updated
    });
  };

  const updateSkillItems = (index: number, commaSeparatedItems: string) => {
    const updated = [...cv.skills];
    updated[index].items = commaSeparatedItems.split(",").map(i => i.trim()).filter(Boolean);
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      skills: updated
    });
  };

  const deleteSkillCategory = (id: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      skills: cv.skills.filter(s => s.id !== id)
    });
  };

  // Project Handlers
  const addProject = () => {
    const newProj: Project = {
      id: Math.random().toString(36).substring(2, 9),
      title: "",
      role: "",
      technologies: [],
      description: [""],
      url: ""
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: [...cv.projects, newProj]
    });
  };

  const updateProject = (index: number, field: keyof Project, value: any) => {
    const updated = [...cv.projects];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: updated
    });
  };

  const updateProjectTech = (index: number, commaTech: string) => {
    const updated = [...cv.projects];
    updated[index].technologies = commaTech.split(",").map(t => t.trim()).filter(Boolean);
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: updated
    });
  };

  const addProjectBullet = (projIndex: number) => {
    const updated = [...cv.projects];
    updated[projIndex].description = [...updated[projIndex].description, ""];
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: updated
    });
  };

  const updateProjectBullet = (projIndex: number, bulletIndex: number, value: string) => {
    const updated = [...cv.projects];
    const desc = [...updated[projIndex].description];
    desc[bulletIndex] = value;
    updated[projIndex].description = desc;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: updated
    });
  };

  const deleteProjectBullet = (projIndex: number, bulletIndex: number) => {
    const updated = [...cv.projects];
    updated[projIndex].description = updated[projIndex].description.filter((_, i) => i !== bulletIndex);
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: updated
    });
  };

  const deleteProject = (id: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      projects: cv.projects.filter(p => p.id !== id)
    });
  };

  // Certification Handlers
  const addCertification = () => {
    const newCert: Certification = {
      id: Math.random().toString(36).substring(2, 9),
      name: "",
      issuer: "",
      date: ""
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      certifications: [...cv.certifications, newCert]
    });
  };

  const updateCertification = (index: number, field: keyof Certification, value: string) => {
    const updated = [...cv.certifications];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      certifications: updated
    });
  };

  const deleteCertification = (id: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      certifications: cv.certifications.filter(c => c.id !== id)
    });
  };

  // Language Handlers
  const addLanguage = () => {
    const newLang: Language = {
      id: Math.random().toString(36).substring(2, 9),
      name: "",
      proficiency: ""
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      languages: [...cv.languages, newLang]
    });
  };

  const updateLanguage = (index: number, field: keyof Language, value: string) => {
    const updated = [...cv.languages];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      languages: updated
    });
  };

  const deleteLanguage = (id: string) => {
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      languages: cv.languages.filter(l => l.id !== id)
    });
  };

  // Achievement Handlers
  const addAchievement = () => {
    const achievementsList = cv.achievements || [];
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      achievements: [...achievementsList, ""]
    });
  };

  const updateAchievement = (index: number, value: string) => {
    const achievementsList = [...(cv.achievements || [])];
    achievementsList[index] = value;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      achievements: achievementsList
    });
  };

  const deleteAchievement = (index: number) => {
    const achievementsList = (cv.achievements || []).filter((_, i) => i !== index);
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      achievements: achievementsList
    });
  };

  // Organizational Experience Handlers
  const addOrganization = () => {
    const orgsList = cv.organizations || [];
    const newOrg: OrganizationalExperience = {
      id: Math.random().toString(36).substring(2, 9),
      organization: "",
      role: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      description: [""]
    };
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      organizations: [...orgsList, newOrg]
    });
  };

  const updateOrganization = (index: number, updated: OrganizationalExperience) => {
    const orgsList = [...(cv.organizations || [])];
    orgsList[index] = updated;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      organizations: orgsList
    });
  };

  const deleteOrganization = (index: number) => {
    const orgsList = (cv.organizations || []).filter((_, i) => i !== index);
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      organizations: orgsList
    });
  };

  const addOrganizationDescriptionBullet = (orgIndex: number) => {
    const orgsList = [...(cv.organizations || [])];
    const org = { ...orgsList[orgIndex] };
    org.description = [...(org.description || []), ""];
    orgsList[orgIndex] = org;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      organizations: orgsList
    });
  };

  const updateOrganizationDescriptionBullet = (orgIndex: number, bulletIndex: number, val: string) => {
    const orgsList = [...(cv.organizations || [])];
    const org = { ...orgsList[orgIndex] };
    const desc = [...(org.description || [])];
    desc[bulletIndex] = val;
    org.description = desc;
    orgsList[orgIndex] = org;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      organizations: orgsList
    });
  };

  const deleteOrganizationDescriptionBullet = (orgIndex: number, bulletIndex: number) => {
    const orgsList = [...(cv.organizations || [])];
    const org = { ...orgsList[orgIndex] };
    org.description = (org.description || []).filter((_, i) => i !== bulletIndex);
    orgsList[orgIndex] = org;
    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      organizations: orgsList
    });
  };

  // Section ordering list mapper
  const defaultSectionsList = [
    { id: "summary", label: "Professional Summary" },
    { id: "experience", label: "Work Experience" },
    { id: "education", label: "Education" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "certifications", label: "Certifications" },
    { id: "languages", label: "Languages" },
    { id: "achievements", label: "Achievements" },
    { id: "organizations", label: "Organizational Experience" }
  ];

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const currentOrder = [...(cv.sectionOrder || defaultSectionsList.map(s => s.id))];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentOrder.length) return;

    // Swap elements
    const temp = currentOrder[index];
    currentOrder[index] = currentOrder[targetIndex];
    currentOrder[targetIndex] = temp;

    onChange({
      ...cv,
      updatedAt: new Date().toISOString(),
      sectionOrder: currentOrder
    });
  };

  const sections = [
    { id: "personal", label: t("cv.tab.personal"), icon: User },
    { id: "summary", label: t("cv.tab.summary"), icon: Sparkles },
    { id: "experience", label: t("cv.tab.experience"), icon: Briefcase },
    { id: "education", label: t("cv.tab.education"), icon: GraduationCap },
    { id: "skills", label: t("cv.tab.skills"), icon: Code },
    { id: "projects", label: t("cv.tab.projects"), icon: PlusCircle },
    { id: "certifications", label: t("cv.tab.certifications"), icon: Award },
    { id: "languages", label: t("cv.tab.languages"), icon: Globe },
    { id: "achievements", label: t("cv.tab.achievements"), icon: Trophy },
    { id: "organizations", label: t("cv.tab.organizations"), icon: Users },
    { id: "ordering", label: t("cv.tab.ordering"), icon: SlidersHorizontal }
  ];

  return (
    <div className="bg-white rounded-2xl border border-brand-mist flex flex-col overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]" id="cv-editor-form">
      {/* Upper Section Navigation */}
      <div className="w-full bg-zinc-50/70 border-b border-brand-mist flex flex-row overflow-x-auto px-3 py-2.5 gap-1 shrink-0 scrollbar-none scroll-smooth">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive 
                  ? "bg-brand-navy text-white shadow-2xs" 
                  : "text-zinc-600 hover:bg-zinc-200/60 hover:text-brand-navy"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Form Fields Content */}
      <div className="flex-1 p-5 sm:p-6 overflow-y-auto max-h-[calc(100vh-180px)]">
        {activeSection === "personal" && (
          <div className="space-y-6">
            {/* AI Scraper & Importer Sub-panel */}
            <div className="bg-zinc-50/80 rounded-xl p-4 sm:p-5 border border-brand-mist flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-brand-navy flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-ocean" />
                  <span>{t("cv.importTitle")}</span>
                </h4>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  {t("cv.importDesc")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowScraper(!showScraper)}
                className="bg-white hover:bg-brand-mist/75 text-zinc-800 border border-[#dce0e6] font-medium px-3.5 py-2 rounded-lg text-xs transition-colors shrink-0"
              >
                {showScraper ? t("cv.hideImporter") : t("cv.importBtn")}
              </button>
            </div>

            {showScraper && (
              <ResumeScraper 
                onParsed={(parsedCV) => {
                  onChange(parsedCV);
                  setShowScraper(false);
                }}
                onCancel={() => setShowScraper(false)}
              />
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-brand-navy">{t("cv.contactTitle")}</h3>
                <p className="text-xs text-zinc-500 mt-0.5">{t("cv.contactDesc")}</p>
              </div>
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-brand-canvas border border-brand-mist rounded-lg self-start sm:self-center shrink-0">
                <span className="text-xs font-medium text-zinc-600 select-none">
                  {lang === "id" ? "Ikon Kontak" : "Contact Icons"}
                </span>
                <button
                  type="button"
                  onClick={() => updatePersonalData("showContactIcons", cv.personalData?.showContactIcons === false)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    cv.personalData?.showContactIcons !== false ? "bg-brand-ocean" : "bg-zinc-300"
                  }`}
                  aria-label="Toggle contact icons"
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ${
                      cv.personalData?.showContactIcons !== false ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.fullName")}</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Rivera"
                  value={cv.personalData?.fullName || ""}
                  onChange={(e) => updatePersonalData("fullName", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.targetJobTitle")}</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Full Stack Engineer"
                  value={cv.personalData?.jobTitle || ""}
                  onChange={(e) => updatePersonalData("jobTitle", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.email")}</label>
                <input
                  type="email"
                  placeholder="e.g. alex.rivera@email.com"
                  value={cv.personalData?.email || ""}
                  onChange={(e) => updatePersonalData("email", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.phone")}</label>
                <input
                  type="text"
                  placeholder="e.g. +1 (555) 019-2834"
                  value={cv.personalData?.phone || ""}
                  onChange={(e) => updatePersonalData("phone", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.location")}</label>
                <input
                  type="text"
                  placeholder="e.g. Austin, TX"
                  value={cv.personalData?.location || ""}
                  onChange={(e) => updatePersonalData("location", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.website")}</label>
                <input
                  type="text"
                  placeholder="e.g. https://alexrivera.dev"
                  value={cv.personalData?.website || ""}
                  onChange={(e) => updatePersonalData("website", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.linkedin")}</label>
                <input
                  type="text"
                  placeholder="e.g. linkedin.com/in/alexrivera"
                  value={cv.personalData?.linkedin || ""}
                  onChange={(e) => updatePersonalData("linkedin", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{t("cv.github")}</label>
                <input
                  type="text"
                  placeholder="e.g. github.com/alexrivera"
                  value={cv.personalData?.github || ""}
                  onChange={(e) => updatePersonalData("github", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-ocean focus:outline-hidden"
                />
              </div>
            </div>

            {/* Custom Links & Extra Contact Fields */}
            <div className="pt-4 border-t border-brand-mist space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-semibold text-brand-navy">
                    {lang === "id" ? "Tautan & Info Tambahan" : "Custom Links & Details"}
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    {lang === "id"
                      ? "Tambahkan URL portofolio lain (Behance, Dribbble, Medium) atau info kontak tambahan."
                      : "Add extra URLs (Behance, Dribbble, Medium) or any custom header details."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addCustomContactField}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-brand-canvas border border-[#dce0e6] hover:border-brand-ocean/50 text-brand-navy text-xs font-medium rounded-lg transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 text-brand-ocean" />
                  <span>{lang === "id" ? "Tambah Bagian" : "Add Field"}</span>
                </button>
              </div>

              {(cv.personalData?.customFields || []).length > 0 && (
                <div className="space-y-2.5">
                  {(cv.personalData?.customFields || []).map((field) => (
                    <div key={field.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder={lang === "id" ? "Label (cth. Behance)" : "Label (e.g. Behance)"}
                        value={field.label}
                        onChange={(e) => updateCustomContactField(field.id, "label", e.target.value)}
                        className="sm:col-span-4 rounded-lg border border-gray-200 px-3 py-2 text-xs focus:border-brand-ocean focus:outline-hidden"
                      />
                      <input
                        type="text"
                        placeholder={lang === "id" ? "URL atau nilai (cth. behance.net/nama)" : "URL or value (e.g. behance.net/alex)"}
                        value={field.value}
                        onChange={(e) => updateCustomContactField(field.id, "value", e.target.value)}
                        className="sm:col-span-7 rounded-lg border border-gray-200 px-3 py-2 text-xs focus:border-brand-ocean focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => deleteCustomContactField(field.id)}
                        className="sm:col-span-1 p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center justify-center"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === "summary" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Professional Summary</h3>
              <p className="text-xs text-gray-500 mt-1">A brief, high-impact 3-4 sentence paragraph highlighting your core value, top skills, and key metrics.</p>
            </div>

            {/* AI Generator Helper */}
            <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-navy " />
                  <span>AI Summary Architect</span>
                </h4>
                {cv.experience && cv.experience.length > 0 ? (
                  <p className="text-xs text-brand-navy leading-relaxed">
                    Ready to summarize your {cv.experience.length} work experience {cv.experience.length === 1 ? "role" : "roles"} into an executive introduction.
                  </p>
                ) : (
                  <p className="text-xs text-brand-navy leading-relaxed font-medium">
                    ⚠️ To generate an AI summary, please fill in your <strong>Work Experience</strong> section first so we have details to build from.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleGenerateAISummary}
                disabled={isGeneratingSummary || !cv.experience || cv.experience.length === 0}
                className={`font-bold px-4 py-2.5 rounded-lg text-[10px] tracking-wider uppercase transition shrink-0 flex items-center justify-center gap-1.5 shadow-xs ${
                  cv.experience && cv.experience.length > 0
                    ? "bg-brand-navy hover:bg-brand-navy text-white"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                }`}
              >
                {isGeneratingSummary ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Analyzing History...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate AI Summary</span>
                  </>
                )}
              </button>
            </div>

            {summaryError && (
              <div className="bg-zinc-50 border border-zinc-200 text-brand-navy p-3 rounded-lg text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{summaryError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">Summary Statement</label>
              <textarea
                rows={6}
                value={cv.summary || ""}
                onChange={(e) => updateSummary(e.target.value)}
                placeholder="Write a concise paragraph detailing your background, major skills, and achievements. Focus on metric-driven outcomes if possible..."
                className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-ocean focus:outline-hidden font-sans"
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">Recommended length: 250 - 400 characters</span>
                <span className="text-xs text-gray-500 font-mono">{(cv.summary || "").length} chars</span>
              </div>
            </div>
          </div>
        )}

        {activeSection === "experience" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Work Experience</h3>
                <p className="text-xs text-gray-500 mt-1">List relevant roles in reverse chronological order. Focus on achievements, not tasks.</p>
              </div>
              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Experience
              </button>
            </div>

            {cv.experience.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <Briefcase className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No experience items added yet.</p>
                <button
                  type="button"
                  onClick={addExperience}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cv.experience.map((exp, expIdx) => (
                  <div key={exp.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => deleteExperience(exp.id)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition"
                      title="Delete experience block"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <h4 className="text-xs font-bold text-brand-navy tracking-wider uppercase">Experience #{expIdx + 1}</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Role / Job Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Lead Engineer"
                          value={exp.role}
                          onChange={(e) => updateExperience(expIdx, "role", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Company</label>
                        <input
                          type="text"
                          placeholder="e.g. TechNexus"
                          value={exp.company}
                          onChange={(e) => updateExperience(expIdx, "company", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Location</label>
                        <input
                          type="text"
                          placeholder="e.g. San Francisco, CA"
                          value={exp.location}
                          onChange={(e) => updateExperience(expIdx, "location", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700">Start Date</label>
                          <input
                            type="text"
                            placeholder="YYYY-MM (e.g. 2021-03)"
                            value={exp.startDate}
                            onChange={(e) => updateExperience(expIdx, "startDate", e.target.value)}
                            className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700">End Date</label>
                          <input
                            type="text"
                            placeholder="YYYY-MM"
                            disabled={exp.current}
                            value={exp.current ? "" : exp.endDate}
                            onChange={(e) => updateExperience(expIdx, "endDate", e.target.value)}
                            className="mt-1 w-full bg-white disabled:bg-gray-100 disabled:text-gray-400 rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`current-exp-${exp.id}`}
                          checked={exp.current}
                          onChange={(e) => updateExperience(expIdx, "current", e.target.checked)}
                          className="rounded border-gray-300 text-brand-navy focus:ring-zinc-900/15 h-4 w-4"
                        />
                        <label htmlFor={`current-exp-${exp.id}`} className="text-xs text-gray-700 font-medium">I currently work in this role</label>
                      </div>
                    </div>

                    {/* Bullet Points */}
                    <div className="space-y-2 mt-4">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-semibold text-gray-700">Bullet points (ATS impact statements)</label>
                        <button
                          type="button"
                          onClick={() => addExperienceBullet(expIdx)}
                          className="text-xs font-semibold text-brand-navy hover:text-brand-navy flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add bullet
                        </button>
                      </div>
                      <div className="space-y-2">
                        {exp.bullets.map((bullet, bulletIdx) => (
                          <div key={bulletIdx} className="flex gap-2 items-center">
                            <span className="text-gray-400 font-mono text-xs">•</span>
                            <textarea
                              rows={2}
                              placeholder="e.g. Optimized database queries, cutting query latency by 45% and system resource utilization."
                              value={bullet}
                              onChange={(e) => updateExperienceBullet(expIdx, bulletIdx, e.target.value)}
                              className="flex-1 bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden font-sans resize-none"
                            />
                            {exp.bullets.length > 1 && (
                              <button
                                type="button"
                                onClick={() => deleteExperienceBullet(expIdx, bulletIdx)}
                                className="text-gray-400 hover:text-brand-navy p-1 rounded hover:bg-gray-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "education" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Education</h3>
                <p className="text-xs text-gray-500 mt-1">Add details about your university degrees and academic history.</p>
              </div>
              <button
                type="button"
                onClick={addEducation}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Education
              </button>
            </div>

            {cv.education.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <GraduationCap className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No education entries added yet.</p>
                <button
                  type="button"
                  onClick={addEducation}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cv.education.map((edu, eduIdx) => (
                  <div key={edu.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => deleteEducation(edu.id)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition"
                      title="Delete education block"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <h4 className="text-xs font-bold text-brand-navy tracking-wider uppercase">Education #{eduIdx + 1}</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Degree / Program</label>
                        <input
                          type="text"
                          placeholder="e.g. B.S. in Computer Science"
                          value={edu.degree}
                          onChange={(e) => updateEducation(eduIdx, "degree", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">School / Institution</label>
                        <input
                          type="text"
                          placeholder="e.g. University of Texas"
                          value={edu.school}
                          onChange={(e) => updateEducation(eduIdx, "school", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Location</label>
                        <input
                          type="text"
                          placeholder="e.g. Austin, TX"
                          value={edu.location}
                          onChange={(e) => updateEducation(eduIdx, "location", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700">Start Date</label>
                          <input
                            type="text"
                            placeholder="YYYY-MM (e.g. 2017-09)"
                            value={edu.startDate}
                            onChange={(e) => updateEducation(eduIdx, "startDate", e.target.value)}
                            className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700">End Date (or Expected)</label>
                          <input
                            type="text"
                            placeholder="YYYY-MM"
                            disabled={edu.current}
                            value={edu.current ? "" : edu.endDate}
                            onChange={(e) => updateEducation(eduIdx, "endDate", e.target.value)}
                            className="mt-1 w-full bg-white disabled:bg-gray-100 disabled:text-gray-400 rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`current-edu-${edu.id}`}
                          checked={edu.current}
                          onChange={(e) => updateEducation(eduIdx, "current", e.target.checked)}
                          className="rounded border-gray-300 text-brand-navy focus:ring-zinc-900/15 h-4 w-4"
                        />
                        <label htmlFor={`current-edu-${edu.id}`} className="text-xs text-gray-700 font-medium">I am currently studying here</label>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-gray-700">GPA, Honors, or Details</label>
                        <input
                          type="text"
                          placeholder="e.g. GPA: 3.8/4.0. Graduated with Honors."
                          value={edu.gpaOrDetails}
                          onChange={(e) => updateEducation(eduIdx, "gpaOrDetails", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "skills" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
                <p className="text-xs text-gray-500 mt-1">Group skills by category to improve ATS parsing accuracy (e.g. Languages, Databases).</p>
              </div>
              <button
                type="button"
                onClick={addSkillCategory}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Category
              </button>
            </div>

            {cv.skills.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <Code className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No skill categories added yet.</p>
                <button
                  type="button"
                  onClick={addSkillCategory}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cv.skills.map((skill, sIdx) => (
                  <div key={skill.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 flex flex-col md:flex-row gap-4 items-start relative">
                    <button
                      type="button"
                      onClick={() => deleteSkillCategory(skill.id)}
                      className="absolute top-4 right-4 md:static md:mt-6 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition shrink-0"
                      title="Delete category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex-1 space-y-3 w-full">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Category Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Languages or Frontend Frameworks"
                          value={skill.category}
                          onChange={(e) => updateSkillCategoryName(sIdx, e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Skills (comma-separated)</label>
                        <input
                          type="text"
                          placeholder="e.g. React, Vue, HTML5, Tailwind CSS"
                          value={skill.items.join(", ")}
                          onChange={(e) => updateSkillItems(sIdx, e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">Separate keywords with commas. Example: React, HTML, CSS</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "projects" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Key Projects</h3>
                <p className="text-xs text-gray-500 mt-1">Highlight significant technical projects or side-gigs that showcase core competencies.</p>
              </div>
              <button
                type="button"
                onClick={addProject}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </button>
            </div>

            {cv.projects.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <PlusCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No projects added yet.</p>
                <button
                  type="button"
                  onClick={addProject}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cv.projects.map((proj, pIdx) => (
                  <div key={proj.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => deleteProject(proj.id)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <h4 className="text-xs font-bold text-brand-navy tracking-wider uppercase">Project #{pIdx + 1}</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Project Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Distributed Task Board"
                          value={proj.title}
                          onChange={(e) => updateProject(pIdx, "title", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Your Role</label>
                        <input
                          type="text"
                          placeholder="e.g. Solo Developer / Team Lead"
                          value={proj.role}
                          onChange={(e) => updateProject(pIdx, "role", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Project URL (Github/Live)</label>
                        <input
                          type="text"
                          placeholder="e.g. https://github.com/..."
                          value={proj.url}
                          onChange={(e) => updateProject(pIdx, "url", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Technologies (comma-separated)</label>
                        <input
                          type="text"
                          placeholder="e.g. React, MongoDB, Node.js"
                          value={proj.technologies.join(", ")}
                          onChange={(e) => updateProjectTech(pIdx, e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                    </div>

                    {/* Bullet Points */}
                    <div className="space-y-2 mt-4">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-semibold text-gray-700">Description / Highlights</label>
                        <button
                          type="button"
                          onClick={() => addProjectBullet(pIdx)}
                          className="text-xs font-semibold text-brand-navy hover:text-brand-navy flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add bullet
                        </button>
                      </div>
                      <div className="space-y-2">
                        {proj.description.map((bullet, bulletIdx) => (
                          <div key={bulletIdx} className="flex gap-2 items-center">
                            <span className="text-gray-400 font-mono text-xs">•</span>
                            <input
                              type="text"
                              placeholder="e.g. Engineered real-time WebSocket messaging layer supporting over 1,000 active instances."
                              value={bullet}
                              onChange={(e) => updateProjectBullet(pIdx, bulletIdx, e.target.value)}
                              className="flex-1 bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                            />
                            {proj.description.length > 1 && (
                              <button
                                type="button"
                                onClick={() => deleteProjectBullet(pIdx, bulletIdx)}
                                className="text-gray-400 hover:text-brand-navy p-1 rounded hover:bg-gray-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "certifications" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Certifications</h3>
                <p className="text-xs text-gray-500 mt-1">Add relevant industry certifications or training programs.</p>
              </div>
              <button
                type="button"
                onClick={addCertification}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Certification
              </button>
            </div>

            {cv.certifications.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <Award className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No certifications added yet.</p>
                <button
                  type="button"
                  onClick={addCertification}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cv.certifications.map((cert, certIdx) => (
                  <div key={cert.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => deleteCertification(cert.id)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition"
                      title="Delete certification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Certification Name</label>
                        <input
                          type="text"
                          placeholder="e.g. AWS Certified Developer"
                          value={cert.name}
                          onChange={(e) => updateCertification(certIdx, "name", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Issuing Organization</label>
                        <input
                          type="text"
                          placeholder="e.g. Amazon Web Services"
                          value={cert.issuer}
                          onChange={(e) => updateCertification(certIdx, "issuer", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Date Earned</label>
                        <input
                          type="text"
                          placeholder="e.g. 2023-08"
                          value={cert.date}
                          onChange={(e) => updateCertification(certIdx, "date", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "languages" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Languages</h3>
                <p className="text-xs text-gray-500 mt-1">List languages and proficiency levels.</p>
              </div>
              <button
                type="button"
                onClick={addLanguage}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Language
              </button>
            </div>

            {cv.languages.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <Globe className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No languages added yet.</p>
                <button
                  type="button"
                  onClick={addLanguage}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cv.languages.map((lang, langIdx) => (
                  <div key={lang.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => deleteLanguage(lang.id)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition"
                      title="Delete language"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Language Name</label>
                        <input
                          type="text"
                          placeholder="e.g. English, French"
                          value={lang.name}
                          onChange={(e) => updateLanguage(langIdx, "name", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Proficiency Level</label>
                        <input
                          type="text"
                          placeholder="e.g. Native, Fluent, Professional Working, Conversational"
                          value={lang.proficiency}
                          onChange={(e) => updateLanguage(langIdx, "proficiency", e.target.value)}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "achievements" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Achievements</h3>
                <p className="text-xs text-gray-500 mt-1">Highlight key professional awards, honors, competitions, or major milestones.</p>
              </div>
              <button
                type="button"
                onClick={addAchievement}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Achievement
              </button>
            </div>

            {!(cv.achievements) || cv.achievements.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <Trophy className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No achievements listed yet.</p>
                <button
                  type="button"
                  onClick={addAchievement}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {cv.achievements.map((ach, achIdx) => (
                  <div key={achIdx} className="flex gap-2 items-start bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                    <span className="text-brand-navy font-bold text-xs mt-2 shrink-0">#{achIdx + 1}</span>
                    <div className="flex-1">
                      <textarea
                        rows={2}
                        placeholder="e.g. Awarded 'Developer of the Year' for successfully delivering the core API system ahead of schedule..."
                        value={ach}
                        onChange={(e) => updateAchievement(achIdx, e.target.value)}
                        className="w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden text-slate-800"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAchievement(achIdx)}
                      className="p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition shrink-0 mt-1"
                      title="Delete achievement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "organizations" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Organizational & Volunteer Experience</h3>
                <p className="text-xs text-gray-500 mt-1">Add details about student clubs, volunteer organizations, board memberships, or communities you've served.</p>
              </div>
              <button
                type="button"
                onClick={addOrganization}
                className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer animate-fade-in"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Organization
              </button>
            </div>

            {!(cv.organizations) || cv.organizations.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
                <Users className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No organizations added yet.</p>
                <button
                  type="button"
                  onClick={addOrganization}
                  className="mt-3 text-xs text-brand-navy font-semibold hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {(cv.organizations || []).map((org, orgIdx) => (
                  <div key={org.id || orgIdx} className="border border-gray-200 rounded-xl p-5 bg-gray-50/40 space-y-4 relative">
                    <button
                      type="button"
                      onClick={() => deleteOrganization(orgIdx)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition shrink-0 cursor-pointer"
                      title="Delete organization"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Organization Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Austin Tech Association"
                          value={org.organization}
                          onChange={(e) => {
                            const updated = { ...org, organization: e.target.value };
                            updateOrganization(orgIdx, updated);
                          }}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Role / Position</label>
                        <input
                          type="text"
                          placeholder="e.g. Technical Coordinator"
                          value={org.role}
                          onChange={(e) => {
                            const updated = { ...org, role: e.target.value };
                            updateOrganization(orgIdx, updated);
                          }}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Location</label>
                        <input
                          type="text"
                          placeholder="e.g. Austin, TX (or Remote)"
                          value={org.location}
                          onChange={(e) => {
                            const updated = { ...org, location: e.target.value };
                            updateOrganization(orgIdx, updated);
                          }}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">Start Date</label>
                        <input
                          type="text"
                          placeholder="e.g. 2022-01"
                          value={org.startDate}
                          onChange={(e) => {
                            const updated = { ...org, startDate: e.target.value };
                            updateOrganization(orgIdx, updated);
                          }}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden text-slate-800"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between items-center">
                          <label className="block text-xs font-semibold text-gray-700">End Date</label>
                          <label className="flex items-center gap-1 text-[10px] text-gray-500 select-none cursor-pointer">
                            <input
                              type="checkbox"
                              checked={org.current}
                              onChange={(e) => {
                                const updated = { ...org, current: e.target.checked, endDate: e.target.checked ? "" : org.endDate };
                                updateOrganization(orgIdx, updated);
                              }}
                              className="rounded-xs border-gray-300 text-brand-navy focus:ring-zinc-900/15 h-3 w-3 cursor-pointer"
                            />
                            <span>Current</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. 2023-12"
                          value={org.endDate}
                          disabled={org.current}
                          onChange={(e) => {
                            const updated = { ...org, endDate: e.target.value };
                            updateOrganization(orgIdx, updated);
                          }}
                          className="mt-1 w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-ocean focus:outline-hidden text-slate-800 disabled:bg-gray-100 disabled:text-gray-400"
                        />
                      </div>
                    </div>

                    {/* Bullets / Key Responsibilities */}
                    <div className="space-y-2 pt-2">
                      <div className="flex justify-between items-center">
                        <span className="block text-xs font-bold text-gray-700 uppercase tracking-wide">Key Roles & Contributions</span>
                        <button
                          type="button"
                          onClick={() => addOrganizationDescriptionBullet(orgIdx)}
                          className="text-[11px] font-bold text-brand-navy hover:text-brand-navy flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add bullet
                        </button>
                      </div>

                      <div className="space-y-2">
                        {(org.description || []).map((bullet, bulletIdx) => (
                          <div key={bulletIdx} className="flex gap-2 items-center">
                            <input
                              type="text"
                              placeholder="e.g. Led a team of 4 coordinators to execute the annual code workshop..."
                              value={bullet}
                              onChange={(e) => updateOrganizationDescriptionBullet(orgIdx, bulletIdx, e.target.value)}
                              className="w-full bg-white rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:border-brand-ocean focus:outline-hidden text-slate-800"
                            />
                            <button
                              type="button"
                              onClick={() => deleteOrganizationDescriptionBullet(orgIdx, bulletIdx)}
                              className="p-1.5 text-gray-400 hover:text-brand-navy rounded-md hover:bg-zinc-50 transition shrink-0 cursor-pointer"
                              title="Delete bullet"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === "ordering" && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 font-sans tracking-tight">Resume Section Layout Order</h3>
              <p className="text-xs text-gray-500 mt-1">Customize the vertical order in which your profile sections are printed on the CV. Make it easy for recruiters to see your strongest qualifications first!</p>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex gap-3 text-brand-navy text-xs shadow-xs">
              <Sparkles className="w-5 h-5 text-brand-navy shrink-0 mt-0.5 " />
              <div>
                <strong className="font-semibold block mb-0.5">Instant Visual Ordering</strong>
                Adjusting this list will immediately change the presentation order in the Live Preview. Position your strongest sections (such as Projects, Work Experience, or Key Skills) higher up to capture immediate attention.
              </div>
            </div>

            {(() => {
              const currentOrder = cv.sectionOrder || defaultSectionsList.map(s => s.id);
              return (
                <div className="space-y-2 max-w-xl">
                  {currentOrder.map((sectionId, index) => {
                    const matchedSection = defaultSectionsList.find(s => s.id === sectionId);
                    const label = matchedSection ? matchedSection.label : sectionId;
                    const isFirst = index === 0;
                    const isLast = index === currentOrder.length - 1;

                    return (
                      <div 
                        key={sectionId} 
                        className="flex items-center justify-between p-3.5 bg-white border border-gray-200 rounded-xl shadow-xs hover:border-zinc-200 hover:bg-zinc-50 transition"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex items-center justify-center w-6 h-6 bg-zinc-50 text-brand-navy text-xs font-bold rounded-lg select-none">
                            {index + 1}
                          </span>
                          <span className="text-sm font-semibold text-gray-800">{label}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveSection(index, 'up')}
                            disabled={isFirst}
                            className={`p-1.5 rounded-lg border transition ${
                              isFirst 
                                ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed" 
                                : "bg-white text-slate-700 border-gray-200 hover:bg-slate-50 hover:text-brand-navy active:scale-95 cursor-pointer"
                            }`}
                            title="Move Section Up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(index, 'down')}
                            disabled={isLast}
                            className={`p-1.5 rounded-lg border transition ${
                              isLast 
                                ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed" 
                                : "bg-white text-slate-700 border-gray-200 hover:bg-slate-50 hover:text-brand-navy active:scale-95 cursor-pointer"
                            }`}
                            title="Move Section Down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
