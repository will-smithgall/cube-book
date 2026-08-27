import { useRef } from "react";
import { Solve } from "@/app/lib/types";
import { formatSolveTime, formatDate } from "@/app/lib/utils";
import { useDashboard } from "@/contexts/DashboardContext";

function formatTimeWithPenalty(time: number, penalty: string | null) {
  const formatted = formatSolveTime(time);
  if (penalty === "PLUS_TWO") return `${formatted}+`;
  return formatted;
}

export default function SolveHistory({ solves }: { solves: Solve[] }) {
  const { selectedSolve, setSelectedSolve } = useDashboard();
  const animatedCount = useRef(0);

  if (solves.length > 0 && animatedCount.current === 0) {
    animatedCount.current = solves.length;
  }

  return (
    <div>
      {solves.map((s, i) => (
        <div
          key={s.id}
          data-solve-id={s.id}
          className={`flex h-[44px] items-center gap-3 border-b border-primary/50 px-4 ${selectedSolve?.id === s.id ? "bg-primary/20" : "hover:bg-foreground/[0.04]"} ${i < animatedCount.current ? "animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-300" : ""}`}
          style={i < animatedCount.current ? { animationDelay: `${Math.min(i * 20, 400)}ms` } : undefined}
          onClick={() => setSelectedSolve(s)}
        >
          <span
            className={`w-[95px] lg:w-[110px] shrink-0 text-lg font-medium tabular-nums ${s.penalty === "DNF" ? "text-destructive line-through" : s.penalty === "PLUS_TWO" ? "text-yellow-400" : "text-foreground"}`}
          >
            {formatTimeWithPenalty(s.solve_time, s.penalty)}
          </span>

          <span className="flex-1 truncate font-mono text-xs text-muted-foreground">{s.scramble}</span>

          <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">{formatDate(s.solve_date)}</span>
        </div>
      ))}
    </div>
  );
}
