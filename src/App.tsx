import React, { useState, useEffect } from "react";
import { CV } from "./types";
import { sampleCV } from "./utils/defaultCV";
import Dashboard from "./components/Dashboard";
import CVForm from "./components/CVForm";
import CVPreview from "./components/CVPreview";
import AITailor from "./components/AITailor";
import CoverLetterGen from "./components/CoverLetterGen";
import FreelanceProposalGen from "./components/FreelanceProposalGen";
import InterviewPrep from "./components/InterviewPrep";
import JobTracker from "./components/JobTracker";
import Login from "./components/Login";
import { getSupabase, isSupabaseConfigured } from "./lib/supabase";
import { saveUserCV, deleteUserCV, syncLocalCVsToDatabase } from "./lib/cvSync";
import { 
  LayoutDashboard, FileText, Sparkles, Send, Mic, Briefcase, 
  User, CheckCircle, Menu, X, ArrowUpRight, ChevronLeft, ChevronRight,
  Database, LogIn, LogOut, Cloud, RefreshCw, AlertCircle, ClipboardList
} from "lucide-react";

export default function App() {
  const [cvList, setCvList] = useState<CV[]>([]);
  const [activeCVId, setActiveCVId] = useState<string | null>(null);
  
  // Dynamic URL Path Routing System
  const [activeTab, setActiveTabState] = useState<string>("dashboard");

  const setActiveTab = (tabId: string) => {
    setActiveTabState(tabId);
    const tabToPathMap: Record<string, string> = {
      "dashboard": "dashboard",
      "editor": "resume-architect",
      "tailor": "ai-cv-matcher",
      "cover-letter": "cover-letter",
      "proposals": "upwork-proposals",
      "tracker": "job-tracker",
      "interview": "mock-interviews"
    };
    const pathName = tabToPathMap[tabId] || tabId;
    if (window.location.pathname !== `/${pathName}`) {
      window.history.pushState(null, "", `/${pathName}`);
    }
  };

  const getTabFromURL = (): string => {
    const path = window.location.pathname.replace(/^\/|\/$/g, "");
    const hash = window.location.hash.replace("#", "");
    const pathToTabMap: Record<string, string> = {
      "dashboard": "dashboard",
      "resume-architect": "editor",
      "editor": "editor",
      "ai-cv-matcher": "tailor",
      "tailor": "tailor",
      "cover-letter": "cover-letter",
      "upwork-proposals": "proposals",
      "proposals": "proposals",
      "job-tracker": "tracker",
      "tracker": "tracker",
      "mock-interviews": "interview",
      "interview": "interview"
    };
    if (pathToTabMap[path]) return pathToTabMap[path];
    if (pathToTabMap[hash]) return pathToTabMap[hash];
    return "dashboard";
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getTabFromURL());
    };
    const initialTab = getTabFromURL();
    setActiveTabState(initialTab);

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [guestMode, setGuestMode] = useState<boolean>(false);
  const [interviewJobDesc, setInterviewJobDesc] = useState<string>("");

  // Supabase & Authentication States
  const [supabaseSession, setSupabaseSession] = useState<any>(null);
  const [isSupabaseSetup, setIsSupabaseSetup] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");

  // Post-login sync handler
  const handlePostLoginSync = async (session: any) => {
    setSyncStatus("syncing");
    try {
      let currentLocalCVs: CV[] = [];
      const stored = localStorage.getItem("ai_ats_cvs");
      if (stored) {
        try {
          currentLocalCVs = JSON.parse(stored) as CV[];
        } catch {
          currentLocalCVs = [];
        }
      }

      const syncedCVs = await syncLocalCVsToDatabase(currentLocalCVs);
      setCvList(syncedCVs);
      
      if (syncedCVs.length > 0) {
        if (!syncedCVs.some(c => c.id === activeCVId)) {
          setActiveCVId(syncedCVs[0].id);
        }
      }
      setSyncStatus("success");
      setTimeout(() => setSyncStatus("idle"), 3000);
    } catch (err) {
      console.error("Post login sync failed:", err);
      setSyncStatus("error");
    }
  };

  // Check setup and manage sessions on mount
  useEffect(() => {
    const configured = isSupabaseConfigured();
    setIsSupabaseSetup(configured);

    if (!configured) {
      setAuthLoading(false);
      loadLocalStorage();
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setAuthLoading(false);
      loadLocalStorage();
      return;
    }

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseSession(session);
      setAuthLoading(false);
      if (session?.user) {
        handlePostLoginSync(session);
      } else {
        loadLocalStorage();
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSupabaseSession(session);
      if (session?.user) {
        handlePostLoginSync(session);
      } else {
        loadLocalStorage();
      }
    });

    const handleSuccessfulSession = async (session: any) => {
      setSyncStatus("syncing");
      const { error } = await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token
      });
      if (error) {
        console.error("Failed to apply session on client:", error);
        setSyncStatus("error");
      } else {
        setSyncStatus("success");
        setSupabaseSession(session);
      }
    };

    // Handle OAuth popup communication
    const handleOAuthMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return;
      }

      if (event.data?.type === 'SUPABASE_OAUTH_SUCCESS') {
        const session = event.data.session;
        if (session) {
          await handleSuccessfulSession(session);
        }
      } else if (event.data?.type === 'SUPABASE_OAUTH_ERROR') {
        console.error("Supabase OAuth error:", event.data.error);
        setSyncStatus("error");
      }
    };

    // BroadcastChannel for cross-tab/popup communication when window.opener is sandboxed/null
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('supabase_oauth_channel');
      bc.onmessage = async (event) => {
        if (event.data?.type === 'SUPABASE_OAUTH_SUCCESS' && event.data.session) {
          await handleSuccessfulSession(event.data.session);
        }
      };
    } catch (e) {
      console.error("BroadcastChannel failed to initialize:", e);
    }

    // Storage event listener fallback (same origin cross-window communication)
    const handleStorageChange = async (event: StorageEvent) => {
      if (event.key === 'supabase_oauth_session' && event.newValue) {
        try {
          const session = JSON.parse(event.newValue);
          if (session) {
            await handleSuccessfulSession(session);
            localStorage.removeItem('supabase_oauth_session');
          }
        } catch (e) {
          console.error("Failed to parse pending session from storage event:", e);
        }
      }
    };

    // Check for any pending session on mount or window focus
    const checkPendingSession = async () => {
      try {
        const pending = localStorage.getItem('supabase_oauth_session');
        if (pending) {
          const session = JSON.parse(pending);
          if (session) {
            await handleSuccessfulSession(session);
          }
          localStorage.removeItem('supabase_oauth_session');
        }
      } catch (e) {
        console.error("Failed to parse pending session from storage on check:", e);
      }
    };

    window.addEventListener("message", handleOAuthMessage);
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", checkPendingSession);
    checkPendingSession();

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("message", handleOAuthMessage);
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", checkPendingSession);
      if (bc) {
        bc.close();
      }
    };
  }, []);

  // Auxiliary loader
  const loadLocalStorage = () => {
    try {
      const stored = localStorage.getItem("ai_ats_cvs");
      if (stored) {
        const parsed = JSON.parse(stored) as CV[];
        if (parsed && parsed.length > 0) {
          setCvList(parsed);
          setActiveCVId(parsed[0].id);
          return;
        }
      }
    } catch (err) {
      console.error("Failed to load local storage data", err);
    }
    setCvList([sampleCV]);
    setActiveCVId(sampleCV.id);
  };

  const activeCV = cvList.find(c => c.id === activeCVId) || cvList[0] || sampleCV;

  // Debounced cloud save for the active CV
  useEffect(() => {
    if (!supabaseSession?.user || !activeCV) return;

    const timer = setTimeout(async () => {
      setSyncStatus("syncing");
      const success = await saveUserCV(activeCV);
      if (success) {
        setSyncStatus("success");
        setTimeout(() => setSyncStatus("idle"), 2000);
      } else {
        setSyncStatus("error");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [activeCV, supabaseSession]);

  // Save to local storage whenever list changes (client cache)
  const saveCVList = (newList: CV[]) => {
    setCvList(newList);
    try {
      localStorage.setItem("ai_ats_cvs", JSON.stringify(newList));
    } catch (err) {
      console.error("Failed to save to local storage", err);
    }
  };

  // Google Login popup launcher
  const handleGoogleLogin = async () => {
    setGuestMode(false);
    const supabase = getSupabase();
    if (!supabase) return;

    setSyncStatus("syncing");
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/auth/callback",
          skipBrowserRedirect: true
        }
      });

      if (error || !data?.url) {
        throw error || new Error("Failed to get authorization URL");
      }

      // Open Google OAuth popup window
      const authWindow = window.open(
        data.url,
        "google_oauth_popup",
        "width=600,height=700,status=no,resizable=yes,scrollbars=yes"
      );

      if (!authWindow) {
        alert("Popup was blocked! Please allow popups for this site to sign in with Google.");
        setSyncStatus("idle");
      }
    } catch (err: any) {
      console.error("Google login initiation error:", err);
      setSyncStatus("error");
    }
  };

  // Log Out launcher
  const handleLogout = async () => {
    setGuestMode(false);
    const supabase = getSupabase();
    if (!supabase) return;

    setSyncStatus("syncing");
    try {
      await supabase.auth.signOut();
      setSyncStatus("idle");
    } catch (err) {
      console.error("Sign out failed:", err);
      setSyncStatus("error");
    }
  };

  // Select active CV
  const handleSelectCV = (id: string) => {
    setActiveCVId(id);
    setActiveTab("editor");
  };

  // Add new CV
  const handleAddCV = (newCV: CV) => {
    const updated = [newCV, ...cvList];
    saveCVList(updated);
    setActiveCVId(newCV.id);
    setActiveTab("editor");
  };

  // Duplicate CV
  const handleDuplicateCV = (cv: CV) => {
    const duplicated: CV = {
      ...JSON.parse(JSON.stringify(cv)),
      id: "cv_" + Math.random().toString(36).substring(2, 9),
      name: `${cv.name} (Copy)`,
      updatedAt: new Date().toISOString()
    };
    const updated = [duplicated, ...cvList];
    saveCVList(updated);
  };

  // Delete CV
  const handleDeleteCV = async (id: string) => {
    if (cvList.length <= 1) return; // Prevent deleting last one
    const updated = cvList.filter(c => c.id !== id);
    saveCVList(updated);
    if (activeCVId === id) {
      setActiveCVId(updated[0].id);
    }

    if (supabaseSession?.user) {
      setSyncStatus("syncing");
      const success = await deleteUserCV(id);
      if (success) {
        setSyncStatus("success");
        setTimeout(() => setSyncStatus("idle"), 2000);
      } else {
        setSyncStatus("error");
      }
    }
  };

  // Update active CV values
  const handleUpdateActiveCV = (updatedCV: CV) => {
    const updated = cvList.map(c => c.id === updatedCV.id ? updatedCV : c);
    saveCVList(updated);
  };

  const handlePracticeInterview = (position: string, company: string, notes?: string) => {
    const formattedDesc = `Role Position: ${position}
Company Name: ${company}

Preparation Notes & Context:
${notes || "Practice standard behavioral and technical questions for this role."}
`;
    setInterviewJobDesc(formattedDesc);
    setActiveTab("interview");
  };

  const tabs = [
    { id: "dashboard", name: "Overview", group: "Workspace", icon: LayoutDashboard },
    { id: "editor", name: "Resume Architect", group: "Workspace", icon: FileText },
    { id: "tailor", name: "AI CV Matching", group: "AI Copilot", icon: Sparkles },
    { id: "cover-letter", name: "Cover Letters", group: "AI Copilot", icon: Send },
    { id: "proposals", name: "Upwork Proposals", group: "AI Copilot", icon: Briefcase },
    { id: "tracker", name: "Job Tracker", group: "Pipeline", icon: ClipboardList },
    { id: "interview", name: "Mock Interviews", group: "Pipeline", icon: Mic }
  ];

  const navGroups = ["Workspace", "AI Copilot", "Pipeline"];
  const activeTabMeta = tabs.find(t => t.id === activeTab) || tabs[0];

  if (!supabaseSession?.user && !guestMode) {
    return (
      <Login 
        onGoogleLogin={handleGoogleLogin}
        onContinueAsGuest={() => setGuestMode(true)}
        authLoading={authLoading}
        isSupabaseSetup={isSupabaseSetup}
      />
    );
  }

  return (
    <div className="min-h-screen bg-brand-canvas flex flex-row text-brand-navy font-sans">
      
      {/* Full-Height SaaS Left Sidebar - Desktop */}
      <aside 
        className={`hidden lg:flex flex-col border-r border-brand-mist bg-white no-print h-screen sticky top-0 transition-all duration-200 relative shrink-0 z-40 select-none ${
          sidebarExpanded ? "w-60" : "w-[68px]"
        }`}
      >
        {/* Brand Header inside Sidebar */}
        <div className={`h-14 border-b border-brand-mist flex items-center shrink-0 ${sidebarExpanded ? "px-4 justify-between" : "justify-center px-2"}`}>
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <div className="w-7 h-7 bg-brand-navy rounded-lg flex items-center justify-center text-white shrink-0 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-brand-aqua" />
            </div>
            {sidebarExpanded && (
              <div className="min-w-0">
                <div className="font-semibold text-brand-navy tracking-[-0.02em] text-sm leading-none">
                  Prepero
                </div>
                <div className="text-[10px] text-zinc-400 font-medium mt-0.5 truncate">
                  Career OS
                </div>
              </div>
            )}
          </button>

          {sidebarExpanded && (
            <button
              type="button"
              onClick={() => setSidebarExpanded(false)}
              className="p-1 rounded-md text-zinc-400 hover:text-brand-navy hover:bg-brand-mist/60 transition-colors"
              title="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {!sidebarExpanded && (
          <button
            type="button"
            onClick={() => setSidebarExpanded(true)}
            className="absolute top-4 -right-3 w-6 h-6 bg-white border border-brand-mist rounded-full flex items-center justify-center hover:bg-zinc-50 hover:border-brand-sand text-zinc-500 shadow-xs transition-all cursor-pointer z-50"
            title="Expand sidebar"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Grouped Sidebar Navigation */}
        <nav className="flex-1 py-4 px-2.5 overflow-y-auto space-y-5">
          {navGroups.map((group) => (
            <div key={group} className="space-y-1">
              {sidebarExpanded && (
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  {group}
                </div>
              )}
              {tabs.filter(t => t.group === group).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center rounded-lg transition-colors cursor-pointer ${
                      sidebarExpanded 
                        ? "px-2.5 py-2 gap-2.5 w-full" 
                        : "p-2.5 justify-center w-full"
                    } ${
                      isActive 
                        ? "bg-brand-ocean-soft text-brand-navy font-semibold" 
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-brand-navy font-medium"
                    }`}
                    title={!sidebarExpanded ? tab.name : undefined}
                  >
                    {isActive && sidebarExpanded && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-brand-ocean" />
                    )}
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-brand-ocean" : "text-zinc-400"}`} />
                    {sidebarExpanded && (
                      <span className="text-[13px] whitespace-nowrap truncate">
                        {tab.name}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Bottom Status Card */}
        <div className="p-3 border-t border-brand-mist shrink-0">
          {sidebarExpanded ? (
            <div className="rounded-xl bg-brand-canvas border border-brand-mist p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-brand-navy">ATS Engine</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>Storage</span>
                <span className="font-medium text-zinc-700">{isSupabaseSetup && supabaseSession?.user ? "Cloud Sync" : "Local Browser"}</span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title="ATS Engine Active">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
          )}
        </div>
      </aside>

      {/* Right Main Column: SaaS Context Topbar + Workspace Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* SaaS Context Topbar */}
        <header className="bg-white/95 backdrop-blur-md border-b border-brand-mist sticky top-0 z-30 no-print">
          <div className="w-full px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            
            {/* Left: Mobile Brand + Desktop Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-1.5 -ml-1 rounded-lg text-zinc-600 hover:bg-brand-mist/75 transition-colors"
                aria-label="Toggle navigation menu"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className="flex lg:hidden items-center gap-2">
                <div className="w-6 h-6 bg-brand-navy rounded-md flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-brand-aqua" />
                </div>
                <span className="font-semibold text-sm text-brand-navy tracking-tight">Prepero</span>
              </div>

              <div className="hidden lg:flex items-center gap-2 text-xs min-w-0">
                <span className="text-zinc-400 font-medium">{activeTabMeta.group}</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
                <span className="font-semibold text-brand-navy truncate">{activeTabMeta.name}</span>
              </div>
            </div>

            {/* Right: Active CV Switcher + Sync + Account */}
            <div className="flex items-center gap-2.5 shrink-0">
              {activeCV && (
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-brand-canvas border border-brand-mist rounded-lg hover:border-brand-ocean/40 transition-colors">
                  <FileText className="w-3.5 h-3.5 text-brand-ocean shrink-0" />
                  <span className="text-[11px] text-zinc-400 font-medium select-none shrink-0">CV:</span>
                  <select
                    value={activeCVId || ""}
                    onChange={(e) => setActiveCVId(e.target.value)}
                    className="bg-transparent border-none text-xs font-semibold text-brand-navy focus:ring-0 focus:outline-hidden cursor-pointer max-w-[240px] pr-1 truncate"
                  >
                    {cvList.map((c) => (
                      <option key={c.id} value={c.id} className="text-zinc-800 font-medium bg-white">
                        {c.name || "Untitled Profile"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Syncing Indicators */}
              {isSupabaseSetup && syncStatus !== "idle" && (
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-canvas border border-brand-mist text-[11px] font-medium">
                  {syncStatus === "syncing" && (
                    <>
                      <RefreshCw className="w-3 h-3 text-brand-ocean animate-spin" />
                      <span className="text-zinc-600">Syncing</span>
                    </>
                  )}
                  {syncStatus === "success" && (
                    <>
                      <Cloud className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700">Synced</span>
                    </>
                  )}
                  {syncStatus === "error" && (
                    <>
                      <AlertCircle className="w-3 h-3 text-rose-600" />
                      <span className="text-rose-700">Sync Error</span>
                    </>
                  )}
                </div>
              )}

              {!isSupabaseSetup ? (
                <div 
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-brand-mist text-zinc-500 rounded-lg text-[11px] font-medium cursor-help"
                  title="Supabase credentials not configured. Changes are saved locally in your browser."
                >
                  <Database className="w-3 h-3 text-brand-ocean" />
                  <span>Local</span>
                </div>
              ) : authLoading ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-zinc-50 border border-brand-mist rounded-lg text-xs text-zinc-400">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                </div>
              ) : supabaseSession?.user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="w-8 h-8 rounded-full bg-brand-navy hover:bg-brand-navy-hover flex items-center justify-center text-white font-semibold text-xs transition-colors cursor-pointer"
                    title="Account settings"
                  >
                    {supabaseSession.user.email ? (
                      <span>{supabaseSession.user.email[0].toUpperCase()}</span>
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {showProfileDropdown && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowProfileDropdown(false)} 
                      />
                      <div className="absolute right-0 mt-2 w-56 bg-white border border-brand-mist rounded-xl shadow-lg shadow-zinc-900/5 py-1.5 z-50">
                        <div className="px-3.5 py-2.5 border-b border-brand-mist/70">
                          <p className="text-[11px] text-zinc-400 font-medium">Signed in as</p>
                          <p className="text-xs font-semibold text-brand-navy truncate mt-0.5" title={supabaseSession.user.email}>
                            {supabaseSession.user.email}
                          </p>
                        </div>
                        <div className="p-1.5">
                          <button
                            onClick={async () => {
                              setShowProfileDropdown(false);
                              await handleLogout();
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-left cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleGoogleLogin}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-navy hover:bg-brand-navy-hover text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {menuOpen && (
            <div className="lg:hidden bg-white border-t border-brand-mist py-3 px-4 space-y-3 shadow-sm">
              {activeCV && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-brand-canvas border border-brand-mist rounded-lg md:hidden">
                  <span className="text-xs text-zinc-500 font-medium shrink-0">Active CV:</span>
                  <select
                    value={activeCVId || ""}
                    onChange={(e) => setActiveCVId(e.target.value)}
                    className="bg-transparent border-none text-xs font-semibold text-brand-navy focus:ring-0 focus:outline-hidden truncate max-w-[200px]"
                  >
                    {cvList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name || "Untitled Profile"}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {navGroups.map((group) => (
                <div key={group} className="space-y-0.5">
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {group}
                  </div>
                  {tabs.filter(t => t.group === group).map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                          isActive 
                            ? "bg-brand-ocean-soft text-brand-navy font-semibold" 
                            : "text-zinc-600 hover:bg-zinc-50 hover:text-brand-navy font-medium"
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? "text-brand-ocean" : "text-zinc-400"}`} />
                        <span>{tab.name}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </header>

        {/* Main Workspace Stage */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8">
          <div className={activeTab === "editor" || activeTab === "tailor" ? "max-w-[1440px] mx-auto" : "max-w-6xl mx-auto"}>
            
            {activeTab === "dashboard" && (
              <Dashboard
                cvList={cvList}
                activeCVId={activeCVId}
                onSelectCV={handleSelectCV}
                onAddCV={handleAddCV}
                onDuplicateCV={handleDuplicateCV}
                onDeleteCV={handleDeleteCV}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === "editor" && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-6 min-w-0">
                  <CVForm cv={activeCV} onChange={handleUpdateActiveCV} />
                </div>
                <div className="xl:col-span-6 min-w-0 xl:sticky xl:top-20">
                  <CVPreview cv={activeCV} />
                </div>
              </div>
            )}

            {activeTab === "tailor" && (
              <AITailor 
                cv={activeCV} 
                onApplyChanges={handleUpdateActiveCV} 
              />
            )}

            {activeTab === "cover-letter" && (
              <CoverLetterGen cv={activeCV} />
            )}

            {activeTab === "proposals" && (
              <FreelanceProposalGen cv={activeCV} />
            )}

            {activeTab === "tracker" && (
              <JobTracker onPracticeInterview={handlePracticeInterview} />
            )}

            {activeTab === "interview" && (
              <InterviewPrep cv={activeCV} defaultJobDescription={interviewJobDesc} />
            )}

          </div>
        </main>

        {/* Subtle SaaS Footer */}
        <footer className="border-t border-brand-mist py-3.5 text-xs text-zinc-400 no-print mt-auto bg-white/60">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© 2026 Prepero · Career Copilot & ATS Architect</p>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-zinc-500">Client-Side Privacy</span>
              <span className="text-zinc-300">·</span>
              <span className="text-zinc-600 font-medium flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                <span>ATS Standard</span>
              </span>
            </div>
          </div>
        </footer>
      </div>

    </div>
  );
}
