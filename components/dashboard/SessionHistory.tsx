import { useRef } from "react";
import { Session } from "@/app/lib/types";
import { formatSolveTime, formatDate } from "@/app/lib/utils";
import { useDashboard } from "@/contexts/DashboardContext";

export default function SessionHistory({ sessions }: { sessions: Session[] }) {
  const { selectedSession, setSelectedSession } = useDashboard();
  const animatedCount = useRef(0);

  // Only animate the first batch of items (initial load)
  // Items beyond the first batch (pagination) won't get animation delays
  if (sessions.length > 0 && animatedCount.current === 0) {
    animatedCount.current = sessions.length;
  }

  return (
    <div>
      {sessions.map((s, i) => (
        <div
          key={s.id}
          className={`flex h-[44px] hover:cursor-pointer items-center border-b border-primary/50 px-4 ${selectedSession?.id === s.id ? "bg-primary/20" : "hover:bg-foreground/[0.04]"} ${i < animatedCount.current ? "animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-300" : ""}`}
          style={i < animatedCount.current ? { animationDelay: `${Math.min(i * 30, 600)}ms` } : undefined}
          onClick={() => setSelectedSession(s)}
        >
          <div className="flex flex-1 shrink-0 lg:w-[35%] lg:flex-none items-center gap-2">
            <span className="text-lg font-medium tabular-nums text-foreground">{formatSolveTime(s.session_average)}</span>
            <span className="text-xs text-muted-foreground">
              {s.total_solves} solve{s.total_solves !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="hidden lg:flex w-[20%] shrink-0 items-center gap-1.5 text-sm">
            <span className="text-xs uppercase text-primary/60">ao5</span>
            <span className="tabular-nums text-foreground">{s.best_ao5 ? formatSolveTime(s.best_ao5) : "—"}</span>
          </div>

          <div className="hidden lg:flex w-[20%] shrink-0 items-center gap-1.5 text-sm">
            <span className="text-xs uppercase text-primary/60">ao12</span>
            <span className="tabular-nums text-foreground">{s.best_ao12 ? formatSolveTime(s.best_ao12) : "—"}</span>
          </div>

          <div className="flex shrink-0 lg:w-[25%] items-center justify-end text-xs text-muted-foreground">
            {formatDate(s.session_start)}
          </div>
        </div>
      ))}
    </div>
  );
}
