import React from "react";
import { LogIn, User, Info, ShieldCheck, ArrowLeft, AlertCircle } from "lucide-react";
import { useLanguage, LanguageSwitcher } from "../lib/i18n";

interface LoginProps {
  onGoogleLogin: () => void;
  onContinueAsGuest: () => void;
  onBackToLanding?: () => void;
  authLoading: boolean;
  authError?: string | null;
  isSupabaseSetup: boolean;
}

export default function Login({
  onGoogleLogin,
  onContinueAsGuest,
  onBackToLanding,
  authLoading,
  authError
}: LoginProps) {
  const { t, lang } = useLanguage();

  return (
    <div className="min-h-screen bg-brand-canvas flex flex-col justify-center items-center px-4 py-12 sm:px-6 font-sans relative">
      {/* Top Bar: Back to Home + Language Switcher */}
      <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between">
        {onBackToLanding ? (
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-brand-navy bg-white border border-brand-mist rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === "id" ? "Kembali" : "Back"}</span>
          </button>
        ) : <div />}
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-sm space-y-7">
        {/* Logo and Branding Header */}
        <div className="flex flex-col items-center text-center">
          <div
            aria-hidden="true"
            className="w-9 h-11 rounded-[4px] border border-brand-navy/25 bg-white flex flex-col justify-center gap-1.5 px-1.5 mb-4 shadow-2xs"
          >
            <span className="block h-[2px] w-full bg-brand-navy" />
            <span className="block h-[2px] w-2/3 bg-brand-ocean" />
            <span className="block h-[2px] w-full bg-brand-sand" />
          </div>
          <h1 className="text-2xl font-semibold text-brand-navy tracking-tight">
            Prepero
          </h1>
          <p className="text-xs font-medium text-zinc-500 mt-1">
            {t("login.tagline")}
          </p>
        </div>

        {/* Login Main Card */}
        <div className="bg-white border border-brand-mist rounded-2xl p-6 sm:p-7 shadow-[0_1px_3px_rgba(1,12,30,0.04)] space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-base font-semibold text-brand-navy">{t("login.title")}</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              {t("login.subtitle")}
            </p>
          </div>

          {authError && (
            <div className="flex items-start gap-2 text-rose-700 text-xs leading-relaxed bg-rose-50 border border-rose-200/70 rounded-xl p-3.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={onGoogleLogin}
              disabled={authLoading}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-brand-navy hover:bg-brand-navy-hover active:bg-brand-navy disabled:opacity-50 text-white font-medium text-[13px] rounded-xl transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{authLoading ? t("login.connecting") : t("login.googleBtn")}</span>
            </button>

            <button
              onClick={onContinueAsGuest}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white hover:bg-zinc-50 active:bg-brand-mist/75 text-zinc-700 hover:text-brand-navy font-medium text-[13px] border border-[#dce0e6] rounded-xl transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>{t("login.guestBtn")}</span>
            </button>
          </div>

          <div className="flex items-start gap-2.5 text-zinc-500 text-xs leading-relaxed bg-zinc-50 border border-brand-mist rounded-xl p-3.5">
            <Info className="w-4 h-4 text-brand-ocean shrink-0 mt-0.5" />
            <span>{t("login.guestNote")}</span>
          </div>
        </div>

        <div className="flex justify-center items-center gap-1.5 text-zinc-400 text-[11px] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t("login.trust")}</span>
        </div>
      </div>
    </div>
  );
}
