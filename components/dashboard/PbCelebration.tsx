"use client";

import { useEffect, useState } from "react";
import { useDashboard } from "@/contexts/DashboardContext";
import { formatSolveTime } from "@/app/lib/utils";
import { Trophy } from "lucide-react";

const LABELS: Record<string, string> = {
  pb: "New Personal Best!",
  ao5: "New Ao5 PB!",
  ao12: "New Ao12 PB!",
};

export default function PbCelebration() {
  const { pbAchievements, clearPbAchievements } = useDashboard();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (pbAchievements.length > 0) {
      setVisible(true);
      setExiting(false);

      // Auto-dismiss after 4 seconds
      const timer = setTimeout(() => {
        setExiting(true);
        setTimeout(() => {
          setVisible(false);
          clearPbAchievements();
        }, 500);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [pbAchievements]);

  if (!visible || pbAchievements.length === 0) return null;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none flex items-start justify-center pt-20">
      {/* Subtle background glow */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${exiting ? "opacity-0" : "opacity-100"}`}
        style={{
          background: "radial-gradient(ellipse at 50% 0%, oklch(0.7 0.2 290 / 0.08) 0%, transparent 60%)",
        }}
      />

      {/* Celebration card */}
      <div
        className={`pointer-events-auto relative flex flex-col items-center gap-3 px-10 py-6 border border-primary/30 bg-card/95 backdrop-blur-sm shadow-[0_0_40px_-5px_oklch(0.7_0.2_290_/_0.3)] transition-all duration-500 ${
          exiting
            ? "opacity-0 translate-y-[-10px] scale-95"
            : "animate-in fade-in slide-in-from-top-4 duration-500"
        }`}
        onClick={() => {
          setExiting(true);
          setTimeout(() => {
            setVisible(false);
            clearPbAchievements();
          }, 500);
        }}
      >
        {/* Trophy icon with glow */}
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            {pbAchievements.length > 1 ? "New Records!" : LABELS[pbAchievements[0].type]}
          </span>
          <Trophy className="h-5 w-5 text-primary animate-pulse" />
        </div>

        {/* PB values */}
        <div className="flex items-center gap-6">
          {pbAchievements.map((achievement) => (
            <div key={achievement.type} className="flex flex-col items-center gap-1">
              <span className="text-3xl font-medium tracking-tight text-foreground">
                {formatSolveTime(achievement.value)}
              </span>
              <span className="text-[10px] uppercase tracking-[0.1em] text-primary/60">
                {achievement.type === "pb" ? "Single" : achievement.type === "ao5" ? "Ao5" : "Ao12"}
              </span>
            </div>
          ))}
        </div>

        {/* Dismiss hint */}
        <span className="text-[9px] text-muted-foreground/50 mt-1">click to dismiss</span>
      </div>
    </div>
  );
}
