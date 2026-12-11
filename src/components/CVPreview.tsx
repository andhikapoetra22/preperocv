import React from "react";
import { CV, TailoredSuggestion } from "../types";
import { Download, FileText, Printer, Mail, Phone, MapPin, Globe, Linkedin, Github, ZoomIn, ZoomOut, Maximize, Sparkles } from "lucide-react";
import { useLanguage } from "../lib/i18n";

interface CVPreviewProps {
  cv: CV;
  highlightedSuggestions?: TailoredSuggestion[];
}

export default function CVPreview({ cv, highlightedSuggestions }: CVPreviewProps) {
  const { t } = useLanguage();
  const [fontFamily, setFontFamily] = React.useState<"sans" | "serif" | "mono">("sans");
  const [themeColor, setThemeColor] = React.useState<string>("text-brand-navy");
  const [containerHeight, setContainerHeight] = React.useState<number>(1123);
  const printableRef = React.useRef<HTMLDivElement>(null);
  
  const previewContainerRef = React.useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = React.useState<number>(0.8);
  const [fitZoom, setFitZoom] = React.useState<number>(0.8);
  const [hasInitializedZoom, setHasInitializedZoom] = React.useState<boolean>(false);

  React.useEffect(() => {
    const updateHeight = () => {
      if (printableRef.current) {
        setContainerHeight(printableRef.current.scrollHeight);
      }
    };
    
    updateHeight();
    const timer = setTimeout(updateHeight, 250);

    if (typeof ResizeObserver !== "undefined" && printableRef.current) {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(printableRef.current);
      return () => {
        observer.disconnect();
        clearTimeout(timer);
      };
    }
    return () => clearTimeout(timer);
  }, [cv, fontFamily, themeColor]);

  React.useEffect(() => {
    const calculateFit = () => {
      if (previewContainerRef.current) {
        const width = previewContainerRef.current.clientWidth - 48; // accounting for padding
        // A4 paper width is 210mm (~794px at 96 DPI)
        const calculated = Math.max(0.4, Math.min(1.2, width / 794));
        setFitZoom(calculated);
      }
    };

    calculateFit();
    const timer = setTimeout(calculateFit, 150);

    window.addEventListener("resize", calculateFit);
    return () => {
      window.removeEventListener("resize", calculateFit);
      clearTimeout(timer);
    };
  }, []);

  React.useEffect(() => {
    if (fitZoom && !hasInitializedZoom) {
      setZoom(fitZoom);
      setHasInitializedZoom(true);
    }
  }, [fitZoom, hasInitializedZoom]);

  // Since renderCVContent(true) has py-[20mm] (150px total), the actual content scrollHeight inside is containerHeight - 150.
  // The content area per page in the preview is 973px.
  // So we calculate pageCount based on 973px slices.
  const actualContentHeight = Math.max(0, containerHeight - 150);
  const pageCount = Math.max(1, Math.ceil(actualContentHeight / 973));

  const printCV = () => {
    window.print();
  };

  const getFontClass = () => {
    switch (fontFamily) {
      case "serif":
        return "font-serif";
      case "mono":
        return "font-mono";
      default:
        return "font-sans";
    }
  };

  // Check if a section has an active AI suggestion
  const getSuggestionFor = (sectionPath: string, fieldPath?: string) => {
    if (!highlightedSuggestions) return null;
    return highlightedSuggestions.find(sug => {
      const matchSection = sug.section.trim().toLowerCase() === sectionPath.toLowerCase();
      if (!fieldPath) return matchSection;
      return matchSection && sug.field.trim().toLowerCase() === fieldPath.toLowerCase();
    });
  };

  // Render the core CV content to keep code DRY, unified, and perfectly scoped
  const renderCVContent = (isForPrint: boolean = false) => {
    return (
      <div 
        className={`bg-white text-slate-800 leading-relaxed text-[12.5px] px-[20mm] ${isForPrint ? "py-[20mm]" : "py-0"} ${getFontClass()} print:p-0 print:w-full`}
        style={{ 
          width: "210mm", 
          minHeight: "297mm", 
          boxSizing: "border-box" 
        }}
      >
        {/* Resume Header */}
        <div className="text-center space-y-2.5 pb-5 border-b border-gray-200">
          <h1 className={`text-2xl md:text-3xl font-bold tracking-tight ${themeColor} uppercase`}>
            {cv.personalData?.fullName || "Your Full Name"}
          </h1>
          <p className="text-sm font-semibold tracking-wide text-gray-600 uppercase">
            {cv.personalData?.jobTitle || "Your Target Job Title"}
          </p>

          {/* Subheader Contact info - ATS-friendly with optional icons and crisp dot separators */}
          {(() => {
            const showIcons = cv.personalData?.showContactIcons !== false;
            const primaryItems = [
              cv.personalData?.location ? { key: "loc", icon: MapPin, text: cv.personalData.location } : null,
              cv.personalData?.email ? { key: "email", icon: Mail, text: cv.personalData.email } : null,
              cv.personalData?.phone ? { key: "phone", icon: Phone, text: cv.personalData.phone } : null,
              cv.personalData?.website ? { key: "web", icon: Globe, text: cv.personalData.website } : null
            ].filter(Boolean) as { key: string; icon: any; text: string }[];

            const secondaryItems = [
              cv.personalData?.linkedin ? { key: "li", icon: Linkedin, label: "LinkedIn", text: cv.personalData.linkedin } : null,
              cv.personalData?.github ? { key: "gh", icon: Github, label: "GitHub", text: cv.personalData.github } : null,
              ...(cv.personalData?.customFields || [])
                .filter((f) => f.value && f.value.trim())
                .map((f) => ({ key: f.id, icon: Globe, label: f.label?.trim(), text: f.value.trim() }))
            ].filter(Boolean) as { key: string; icon: any; label?: string; text: string }[];

            return (
              <>
                {primaryItems.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-gray-700 font-medium">
                    {primaryItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <React.Fragment key={item.key}>
                          {idx > 0 && (
                            <span className={`text-gray-400 select-none ${showIcons ? "hidden print:inline-block" : "inline-block"}`}>•</span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            {showIcons && <Icon className="w-3 h-3 text-slate-500 print:hidden shrink-0" />}
                            <span>{item.text}</span>
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}

                {secondaryItems.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-gray-600 font-medium pt-0.5">
                    {secondaryItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <React.Fragment key={item.key}>
                          {idx > 0 && (
                            <span className={`text-gray-400 select-none ${showIcons ? "hidden print:inline-block" : "inline-block"}`}>•</span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            {showIcons && <Icon className="w-3 h-3 text-slate-400 print:hidden shrink-0" />}
                            {!showIcons && item.label && !item.text.toLowerCase().includes(item.label.toLowerCase()) ? (
                              <span><strong className="font-semibold text-gray-700">{item.label}:</strong> {item.text}</span>
                            ) : (
                              <span>{item.text}</span>
                            )}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </div>

        {/* Dynamic Sections */}
        {(cv.sectionOrder || [
          "summary",
          "experience",
          "education",
          "skills",
          "projects",
          "certifications",
          "languages",
          "achievements",
          "organizations"
        ]).map((secId) => {
          switch (secId) {
            case "summary":
              return cv.summary ? (
                <div key="summary" className="py-3" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                  {(() => {
                    const sug = getSuggestionFor("summary", "summary");
                    return (
                      <div className={`space-y-2 transition-all ${sug ? "bg-zinc-50 border-l-4 border-black px-3 py-2 my-2 rounded-r-lg shadow-2xs  print:bg-transparent print:border-none print:p-0 print:m-0 print:animate-none" : ""}`}>
                        <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 flex items-center justify-between`}>
                          <span>Professional Summary</span>
                          {sug && <Sparkles className="w-3.5 h-3.5 text-brand-navy print:hidden shrink-0" />}
                        </h2>
                        <p className="text-gray-700 text-[12.5px] leading-relaxed text-justify">
                          {cv.summary}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              ) : null;

            case "experience":
              return cv.experience && cv.experience.length > 0 ? (
                <div key="experience" className="py-3">
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-2`}>
                    Professional Experience
                  </h2>
                  <div className="space-y-3">
                    {cv.experience.map((exp, expIdx) => (
                      <div key={exp.id} className="space-y-1" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                        {/* Role / Dates */}
                        {(() => {
                          const roleSug = getSuggestionFor(`experience[${expIdx}]`, "role") || getSuggestionFor(`experience[${expIdx}]`, "title");
                          return (
                            <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between font-semibold text-slate-900 text-[13px] transition-all ${roleSug ? "bg-zinc-50 border-l-4 border-black px-2 py-1 rounded-r-md  print:bg-transparent print:border-none print:p-0 print:m-0 print:animate-none" : ""}`}>
                              <div className="flex flex-wrap items-center gap-1">
                                <span>{exp.role || "Job Title"}</span>
                                {roleSug && <Sparkles className="w-3 h-3 text-brand-navy print:hidden shrink-0 inline-block ml-0.5" />}
                                <span className="text-gray-400 font-normal">|</span>
                                <span className="text-gray-600 font-medium">{exp.company || "Company Name"}</span>
                              </div>
                              <div className="text-xs text-gray-500 font-medium sm:text-right">
                                <span>{exp.startDate || "Start"}</span> – <span>{exp.current ? "Present" : exp.endDate || "End"}</span>
                                {exp.location && <span className="ml-1 text-gray-400">({exp.location})</span>}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Bullets */}
                        {exp.bullets && exp.bullets.length > 0 && (
                          <ul className="list-disc pl-5 space-y-0.5 text-gray-700 text-[12.5px] leading-relaxed">
                            {exp.bullets.map((b, idx) => {
                              if (!b) return null;
                              const bulletSug = getSuggestionFor(`experience[${expIdx}]`, `bullets[${idx}]`);
                              return (
                                <li 
                                  key={idx} 
                                  className={`text-justify transition-all ${bulletSug ? "bg-zinc-50 border-l-4 border-black px-2 py-1 my-0.5 rounded-r-md  print:bg-transparent print:border-none print:p-0 print:m-0 print:animate-none list-none pl-1" : ""}`}
                                >
                                  <span className="flex items-start gap-1.5">
                                    {bulletSug && <Sparkles className="w-3.5 h-3.5 text-brand-navy mt-0.5 shrink-0 print:hidden" />}
                                    <span>{b}</span>
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;

            case "education":
              return cv.education && cv.education.length > 0 ? (
                <div key="education" className="py-3">
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-2`}>
                    Education
                  </h2>
                  <div className="space-y-2">
                    {cv.education.map((edu) => (
                      <div key={edu.id} className="space-y-0.5" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between font-semibold text-slate-900 text-[13px]">
                          <div className="flex flex-wrap items-center gap-1">
                            <span>{edu.degree || "Degree"}</span>
                            <span className="text-gray-400 font-normal">|</span>
                            <span className="text-gray-600 font-medium">{edu.school || "School / University"}</span>
                          </div>
                          <div className="text-xs text-gray-500 font-medium sm:text-right">
                            <span>{edu.startDate || "Start"}</span> – <span>{edu.current ? "Present" : edu.endDate || "End"}</span>
                            {edu.location && <span className="ml-1 text-gray-400">({edu.location})</span>}
                          </div>
                        </div>
                        {edu.gpaOrDetails && (
                          <p className="text-xs text-gray-600 italic leading-relaxed pl-1">{edu.gpaOrDetails}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;

            case "skills":
              return cv.skills && cv.skills.length > 0 ? (
                <div key="skills" className="py-3" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-1.5`}>
                    Technical & Core Skills
                  </h2>
                  <div className="space-y-1 pt-0.5 text-[12.5px]">
                    {cv.skills.map((skill, skillIdx) => {
                      if (!skill.category) return null;
                      const skillSug = getSuggestionFor(`skills[${skillIdx}]`) || getSuggestionFor("skills");
                      return (
                        <div 
                          key={skill.id} 
                          className={`leading-relaxed transition-all ${skillSug ? "bg-zinc-50 border-l-4 border-black px-2 py-1 rounded-r-md  print:bg-transparent print:border-none print:p-0 print:m-0 print:animate-none flex items-center gap-1.5" : ""}`} 
                        >
                          {skillSug && <Sparkles className="w-3.5 h-3.5 text-brand-navy shrink-0 print:hidden" />}
                          <div>
                            <strong className="text-slate-800">{skill.category}: </strong>
                            <span className="text-gray-700">{skill.items.join(", ")}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null;

            case "projects":
              return cv.projects && cv.projects.length > 0 ? (
                <div key="projects" className="py-3">
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-2`}>
                    Key Projects & Contributions
                  </h2>
                  <div className="space-y-3">
                    {cv.projects.map((proj, projIdx) => (
                      <div key={proj.id} className="space-y-0.5" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between font-semibold text-slate-900 text-[13px]">
                          <div className="flex flex-wrap items-center gap-1">
                            <span>{proj.title || "Project Title"}</span>
                            {proj.role && (
                              <>
                                <span className="text-gray-400 font-normal">|</span>
                                <span className="text-gray-600 font-medium">{proj.role}</span>
                              </>
                            )}
                          </div>
                          {proj.url && (
                            <div className="text-xs text-brand-navy font-medium hover:underline flex items-center gap-0.5">
                              <span className="print:hidden">View Project</span>
                              <span className="hidden print:inline text-gray-500 font-normal">{proj.url}</span>
                            </div>
                          )}
                        </div>
                        {proj.technologies && proj.technologies.length > 0 && (
                          <p className="text-xs text-gray-600 leading-normal mb-1">
                            <strong>Technologies:</strong> {proj.technologies.join(", ")}
                          </p>
                        )}
                        {proj.description && proj.description.length > 0 && (
                          <ul className="list-disc pl-5 space-y-0.5 text-gray-700 text-[12.5px] leading-relaxed">
                            {proj.description.map((bullet, idx) => {
                              if (!bullet) return null;
                              const bulletSug = getSuggestionFor(`projects[${projIdx}]`, `description[${idx}]`);
                              return (
                                <li 
                                  key={idx} 
                                  className={`text-justify transition-all ${bulletSug ? "bg-zinc-50 border-l-4 border-black px-2 py-1 my-0.5 rounded-r-md  print:bg-transparent print:border-none print:p-0 print:m-0 print:animate-none list-none pl-1" : ""}`}
                                >
                                  <span className="flex items-start gap-1.5">
                                    {bulletSug && <Sparkles className="w-3.5 h-3.5 text-brand-navy mt-0.5 shrink-0 print:hidden" />}
                                    <span>{bullet}</span>
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;

            case "certifications":
              return cv.certifications && cv.certifications.length > 0 ? (
                <div key="certifications" className="py-2" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-1`}>
                    Certifications
                  </h2>
                  <ul className="list-disc pl-5 space-y-0.5 text-gray-700 text-[12.5px] leading-relaxed">
                    {cv.certifications.map((cert) => cert.name && (
                      <li key={cert.id}>
                        <strong>{cert.name}</strong> – <span>{cert.issuer}</span> {cert.date && <span className="text-gray-400 font-mono text-xs">({cert.date})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;

            case "languages":
              return cv.languages && cv.languages.length > 0 ? (
                <div key="languages" className="py-2" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-1`}>
                    Languages
                  </h2>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 pt-0.5 text-[12.5px] text-gray-700">
                    {cv.languages.map((lang) => lang.name && (
                      <div key={lang.id} className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-800">{lang.name}:</span>
                        <span>{lang.proficiency || "Professional"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;

            case "achievements":
              return cv.achievements && cv.achievements.length > 0 ? (
                <div key="achievements" className="py-2" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-1`}>
                    Key Achievements & Awards
                  </h2>
                  <ul className="list-disc pl-5 space-y-0.5 text-gray-700 text-[12.5px] leading-relaxed">
                    {cv.achievements.map((ach, achIdx) => ach && (
                      <li key={achIdx} className="text-justify">
                        {ach}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;

            case "organizations":
              return cv.organizations && cv.organizations.length > 0 ? (
                <div key="organizations" className="py-3">
                  <h2 className={`text-sm font-bold uppercase tracking-wider ${themeColor} border-b border-gray-200 pb-1 mb-2`}>
                    Organizational & Volunteer Experience
                  </h2>
                  <div className="space-y-3">
                    {cv.organizations.map((org, orgIdx) => (
                      <div key={org.id || orgIdx} className="space-y-1" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between font-semibold text-slate-900 text-[13px]">
                          <div className="flex flex-wrap items-center gap-1">
                            <span>{org.role || "Role"}</span>
                            <span className="text-gray-400 font-normal">|</span>
                            <span className="text-gray-600 font-medium">{org.organization || "Organization"}</span>
                          </div>
                          <div className="text-xs text-gray-500 font-medium sm:text-right">
                            <span>{org.startDate || "Start"}</span> – <span>{org.current ? "Present" : org.endDate || "End"}</span>
                            {org.location && <span className="ml-1 text-gray-400">({org.location})</span>}
                          </div>
                        </div>
                        {org.description && org.description.length > 0 && (
                          <ul className="list-disc pl-5 space-y-0.5 text-gray-700 text-[12.5px] leading-relaxed">
                            {org.description.map((bullet, idx) => {
                              if (!bullet) return null;
                              return (
                                <li key={idx} className="text-justify">
                                  <span>{bullet}</span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;

            default:
              return null;
          }
        })}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-brand-mist flex flex-col overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]" id="cv-preview-container">
      {/* Settings / Actions bar */}
      <div className="px-4 py-3 border-b border-brand-mist bg-zinc-50/70 flex flex-wrap gap-3 items-center justify-between no-print">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-brand-ocean" />
          <span className="text-xs font-semibold text-zinc-800">{t("cv.previewTitle")}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Zoom Selector */}
          <div className="flex items-center bg-white border border-[#dce0e6] rounded-lg p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setZoom(prev => Math.max(fitZoom, prev - 0.1))}
              disabled={zoom <= fitZoom + 0.01}
              className={`p-1.5 rounded-md transition-colors ${zoom <= fitZoom + 0.01 ? "text-zinc-300 cursor-not-allowed" : "text-zinc-600 hover:bg-brand-mist/75"}`}
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-medium text-zinc-600 w-10 text-center select-none tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom(prev => Math.min(1.5, prev + 0.1))}
              disabled={zoom >= 1.5}
              className={`p-1.5 rounded-md transition-colors ${zoom >= 1.5 ? "text-zinc-300 cursor-not-allowed" : "text-zinc-600 hover:bg-brand-mist/75"}`}
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-zinc-200 mx-0.5">|</span>
            <button
              type="button"
              onClick={() => setZoom(fitZoom)}
              className="text-[11px] px-2 py-1 rounded-md font-medium text-zinc-600 hover:text-brand-navy hover:bg-brand-mist/75 transition-colors flex items-center gap-1"
              title="Fit to Container Width"
            >
              <Maximize className="w-3 h-3" />
              <span>{t("cv.fit")}</span>
            </button>
          </div>

          {/* Font Selector */}
          <div className="flex items-center bg-white border border-[#dce0e6] rounded-lg p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setFontFamily("sans")}
              className={`text-[11px] px-2 py-1 rounded-md font-medium transition-colors ${fontFamily === "sans" ? "bg-brand-navy text-white" : "text-zinc-600 hover:bg-brand-mist/75"}`}
            >
              Sans
            </button>
            <button
              type="button"
              onClick={() => setFontFamily("serif")}
              className={`text-[11px] px-2 py-1 rounded-md font-medium transition-colors ${fontFamily === "serif" ? "bg-brand-navy text-white" : "text-zinc-600 hover:bg-brand-mist/75"}`}
            >
              Serif
            </button>
            <button
              type="button"
              onClick={() => setFontFamily("mono")}
              className={`text-[11px] px-2 py-1 rounded-md font-medium transition-colors ${fontFamily === "mono" ? "bg-brand-navy text-white" : "text-zinc-600 hover:bg-brand-mist/75"}`}
            >
              Mono
            </button>
          </div>

          {/* CV Ink Color */}
          <div className="flex items-center bg-white border border-[#dce0e6] rounded-lg px-2 py-1.5 gap-1.5">
            {[
              { id: "text-brand-navy", bg: "bg-brand-navy", label: "Midnight Navy" },
              { id: "text-[#1f6c91]", bg: "bg-brand-ocean", label: "Ocean Blue" },
              { id: "text-[#1e6a6d]", bg: "bg-brand-aqua", label: "Seafoam Teal" },
              { id: "text-neutral-900", bg: "bg-neutral-900", label: "Classic Black" }
            ].map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                onClick={() => setThemeColor(swatch.id)}
                className={`w-3.5 h-3.5 rounded-full ${swatch.bg} transition-all ${
                  themeColor === swatch.id
                    ? "ring-2 ring-offset-1 ring-brand-navy"
                    : "opacity-75 hover:opacity-100"
                }`}
                title={swatch.label}
              />
            ))}
          </div>

          {/* Download PDF via Printer */}
          <button
            type="button"
            onClick={printCV}
            className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy-hover text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t("cv.exportPdf")}</span>
          </button>
        </div>
      </div>

      {/* Actual PDF Printable CV Canvas */}
      <div 
        ref={previewContainerRef}
        className="flex-1 p-5 sm:p-6 overflow-auto max-h-[calc(100vh-180px)] bg-brand-mist/70 no-print"
      >
        <div className="flex flex-col items-center gap-4 w-full mx-auto">
          {/* Page Count Badge */}
          <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-brand-mist text-[11px] font-medium text-zinc-600 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-ocean" />
            <span className="tabular-nums">A4 · {pageCount} {pageCount > 1 ? t("cv.pages") : t("cv.page")}</span>
          </div>

          {/* Scaling Wrapper that wraps the printable CV canvas */}
          <div 
            className="flex items-start justify-start overflow-visible no-print shrink-0 mx-auto"
            style={{
              width: `${794 * zoom}px`,
              height: `${((1123 * pageCount) + (24 * (pageCount - 1))) * zoom}px`,
              transition: "width 0.15s ease, height 0.15s ease"
            }}
          >
            <div 
              className="flex flex-col gap-[24px] origin-top-left shrink-0"
              style={{
                width: "794px",
                transform: `scale(${zoom})`,
                boxSizing: "border-box"
              }}
            >
              {Array.from({ length: pageCount }).map((_, index) => (
                <div 
                  key={index}
                  className="relative bg-white shadow-lg shadow-zinc-900/5 ring-1 ring-zinc-900/10 shrink-0 overflow-hidden flex flex-col rounded-[2px]" 
                  style={{ 
                    width: "794px", 
                    height: "1123px",
                    boxSizing: "border-box"
                  }}
                >
                  {/* Floating Page Number indicator */}
                  <div className="absolute top-3 right-3 bg-brand-navy/75 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-md z-30 select-none tabular-nums">
                    {index + 1} / {pageCount}
                  </div>

                  {/* Top Margin Spacer - 20mm seamless margin */}
                  <div style={{ height: "75px" }} className="w-full shrink-0 bg-white" />

                  {/* Sliced Content Window */}
                  <div 
                    className="relative overflow-hidden w-full flex-1 bg-white"
                    style={{ height: "973px" }}
                  >
                    <div 
                      className="absolute top-0 left-0 bg-white"
                      style={{
                        width: "794px",
                        transform: `translateY(-${index * 973}px)`,
                      }}
                    >
                      {renderCVContent(false)}
                    </div>
                  </div>

                  {/* Bottom Margin Spacer - 20mm seamless margin */}
                  <div style={{ height: "75px" }} className="w-full shrink-0 bg-white" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hidden printable CV for scroll height measurement and actual printing */}
      <div className="absolute left-[-9999px] top-[-9999px] opacity-0 pointer-events-none print:relative print:left-0 print:top-0 print:opacity-100 print:pointer-events-auto">
        <div 
          id="cv-printable-area"
          className="bg-white print:p-0 print:w-[210mm] flex flex-col"
        >
          {/* Hidden element for measuring scroll height inside React effects */}
          <div className="hidden" style={{ width: "210mm", minHeight: "297mm" }}>
            <div ref={printableRef}>
              {renderCVContent(true)}
            </div>
          </div>

          {/* Sliced high-fidelity print pages */}
          {Array.from({ length: pageCount }).map((_, index) => (
            <div 
              key={index}
              className="bg-white overflow-hidden flex flex-col shrink-0" 
              style={{ 
                width: "210mm", 
                height: "297mm",
                boxSizing: "border-box",
                pageBreakAfter: index < pageCount - 1 ? "always" : "auto",
                breakAfter: index < pageCount - 1 ? "page" : "auto"
              }}
            >
              {/* Top Margin Spacer - 20mm seamless margin */}
              <div style={{ height: "20mm" }} className="w-full shrink-0 bg-white" />

              {/* Sliced Content Window */}
              <div 
                className="relative overflow-hidden w-full flex-1 bg-white"
                style={{ height: "257mm" }}
              >
                <div 
                  className="absolute top-0 left-0 bg-white"
                  style={{
                    width: "210mm",
                    transform: `translateY(-${index * 257}mm)`,
                  }}
                >
                  {renderCVContent(false)}
                </div>
              </div>

              {/* Bottom Margin Spacer - 20mm seamless margin */}
              <div style={{ height: "20mm" }} className="w-full shrink-0 bg-white" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
