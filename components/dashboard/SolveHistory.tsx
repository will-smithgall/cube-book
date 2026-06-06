import { Solve } from "@/app/lib/types";
import { formatSolveTime, formatDate } from "@/app/lib/utilts";
import { Clock, Calendar, Shuffle, Layers } from "lucide-react";

function PenaltyBadge({ penalty }: { penalty: string | null }) {
  if (penalty === "PLUS_TWO") return <span className="text-[10px] font-medium text-yellow-400">+2</span>;
  if (penalty === "DNF") return <span className="text-[10px] font-medium text-destructive">DNF</span>;
  return null;
}

export default function SolveHistory({ solves }: { solves: Solve[] }) {
  return (
    <div>
      {solves.map((s) => (
        <div key={s.id} className="flex items-center border-b border-primary/50 px-4 py-3">
          {/* Time + penalty */}
          <div className="flex w-[20%] shrink-0 items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-primary/70" />
            <span
              className={`text-base font-medium ${s.penalty === "DNF" ? "text-muted-foreground line-through" : "text-foreground"}`}
            >
              {formatSolveTime(s.solve_time)}
            </span>
            <PenaltyBadge penalty={s.penalty} />
          </div>

          {/* Scramble */}
          <div className="flex w-[55%] shrink-0 items-center gap-2 overflow-hidden">
            <Shuffle className="h-3.5 w-3.5 shrink-0 text-primary/40" />
            <span className="truncate text-sm text-muted-foreground">{s.scramble}</span>
          </div>

          {/* Date + session */}
          <div className="flex w-[25%] shrink-0 items-center justify-end gap-2">
            <span className="flex w-[25%] items-center gap-1 text-xs tabular-nums text-muted-foreground/70">
              <Layers className="h-3 w-3 text-primary/40" />
              {s.session_id === 1 ? <>{s.session_id}</> : s.session_id}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground/70">
              <Calendar className="h-3 w-3 text-primary/40" />
              {formatDate(s.solve_date)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
