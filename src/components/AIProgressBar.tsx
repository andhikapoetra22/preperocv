import React, { useEffect, useState } from "react";
import { ScanSearch, Clock } from "lucide-react";
import { useLanguage } from "../lib/i18n";

interface AIProgressBarProps {
  title: string;
  stages: string[];
  estimatedSeconds?: number;
  compact?: boolean;
}

export default function AIProgressBar({
  title,
  stages,
  estimatedSeconds = 8,
  compact = false
}: AIProgressBarProps) {
  const { t } = useLanguage();
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    setElapsedMs(0);
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 150);
    return () => clearInterval(timer);
  }, [title, estimatedSeconds]);

  const totalMs = Math.max(estimatedSeconds, 2) * 1000;
  // Ease smoothly up to 94% so the bar never stalls abruptly at 100% before response arrives
  const rawRatio = elapsedMs / totalMs;
  const easedProgress =
    rawRatio < 1
      ? Math.min(92, Math.round((1 - Math.pow(1 - rawRatio, 1.6)) * 92))
      : Math.min(96, 92 + Math.floor((elapsedMs - totalMs) / 2500));

  const remainingSeconds = Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
  const stageIndex = Math.min(
    stages.length - 1,
    Math.floor((easedProgress / 95) * stages.length)
  );

  return (
    <div
      className={`bg-white border border-brand-mist rounded-xl shadow-[0_1px_2px_rgba(1,12,30,0.03)] ${
        compact ? "p-4 space-y-3" : "p-6 sm:p-7 space-y-4"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-brand-ocean-soft flex items-center justify-center shrink-0">
            <ScanSearch aria-hidden="true" className="w-3.5 h-3.5 text-brand-ocean" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-semibold text-brand-navy truncate">
              {title}
            </h4>
            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
              {stages[stageIndex]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-ocean bg-brand-ocean-soft px-2 py-0.5 rounded-full tabular-nums">
            <Clock className="w-3 h-3" />
            {remainingSeconds > 0 ? t("progress.left", { s: remainingSeconds }) : t("progress.finalizing")}
          </span>
          <span className="text-xs font-semibold text-brand-navy tabular-nums w-8 text-right">
            {easedProgress}%
          </span>
        </div>
      </div>

      {/* Determinate Smooth Progress Bar */}
      <div className="w-full h-2 bg-brand-mist rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-ocean rounded-full transition-all duration-200 ease-out"
          style={{ width: `${Math.max(6, easedProgress)}%` }}
        />
      </div>

      {!compact && (
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span>{t("progress.step", { current: stageIndex + 1, total: stages.length })}</span>
          <span>{t("progress.powered")}</span>
        </div>
      )}
    </div>
  );
}
