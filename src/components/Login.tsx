import React from "react";
import { Sparkles, LogIn, User, Info, ShieldCheck } from "lucide-react";

interface LoginProps {
  onGoogleLogin: () => void;
  onContinueAsGuest: () => void;
  authLoading: boolean;
  isSupabaseSetup: boolean;
}

export default function Login({
  onGoogleLogin,
  onContinueAsGuest,
  authLoading,
  isSupabaseSetup
}: LoginProps) {
  return (
    <div className="min-h-screen bg-brand-canvas flex flex-col justify-center items-center px-4 py-12 sm:px-6 font-sans">
      <div className="w-full max-w-sm space-y-7">
        
        {/* Logo and Branding Header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-11 h-11 bg-brand-navy rounded-xl flex items-center justify-center text-white shadow-sm mb-4">
            <Sparkles className="w-5 h-5 text-brand-aqua" />
          </div>
          <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">
            Prepero
          </h1>
          <p className="text-xs font-medium text-zinc-500 mt-1">
            Career Copilot & ATS Architect
          </p>
        </div>

        {/* Login Main Card */}
        <div className="bg-white border border-brand-mist rounded-2xl p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-base font-semibold text-brand-navy">Sign in to your workspace</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Real-time ATS scoring, cloud sync, and tailored career tools.
            </p>
          </div>

          <div className="space-y-3">
            {/* Google Authentication Button */}
            <button
              onClick={onGoogleLogin}
              disabled={authLoading}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-brand-navy hover:bg-brand-navy-hover active:bg-brand-navy disabled:opacity-50 text-white font-medium text-[13px] rounded-xl transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{authLoading ? "Connecting to Google..." : "Sign in with Google"}</span>
            </button>

            {/* Guest Entry Button */}
            <button
              onClick={onContinueAsGuest}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white hover:bg-zinc-50 active:bg-brand-mist/75 text-zinc-700 hover:text-brand-navy font-medium text-[13px] border border-[#dce0e6] rounded-xl transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>Continue as Guest</span>
            </button>
          </div>

          {/* Subtler Info Footer */}
          <div className="flex items-start gap-2.5 text-zinc-500 text-xs leading-relaxed bg-zinc-50 border border-zinc-200/60 rounded-xl p-3.5">
            <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
            <span>
              Guest mode saves your resumes locally in this browser without cloud sync.
            </span>
          </div>
        </div>

        {/* Subtle trust footer */}
        <div className="flex justify-center items-center gap-1.5 text-zinc-400 text-[11px] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Secure Google OAuth · Client-Side Privacy</span>
        </div>

      </div>
    </div>
  );
}
