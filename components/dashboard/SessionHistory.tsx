import { Session } from "@/app/lib/types";
import { formatSolveTime, formatDate } from "@/app/lib/utilts";

function DateRange({ start, end }: { start: string | null; end: string | null }) {
  const s = formatDate(start);
  const e = formatDate(end);

  if (!s && !e) return <span className="text-muted-foreground/40">No date</span>;
  if (s && !e) return <span>{s}</span>;
  if (s && e && s === e) return <span>{s}</span>;
  return (
    <span>
      {s} — {e}
    </span>
  );
}

export default function SessionHistory({ sessions }: { sessions: Session[] }) {
  return (
    <div>
      {sessions.map((s) => (
        <div key={s.id} className="flex h-[44px] items-center border-b border-primary/50 px-4 hover:bg-foreground/[0.04]">
          <div className="flex w-[35%] shrink-0 items-center gap-2">
            <span className="text-lg font-medium tabular-nums text-foreground">{formatSolveTime(s.session_average)}</span>
            <span className="text-xs text-muted-foreground">
              {s.total_solves} solve{s.total_solves !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex w-[20%] shrink-0 items-center gap-1.5 text-sm">
            <span className="text-xs uppercase text-primary/60">ao5</span>
            <span className="tabular-nums text-foreground">{s.best_ao5 ? formatSolveTime(s.best_ao5) : "—"}</span>
          </div>

          <div className="flex w-[20%] shrink-0 items-center gap-1.5 text-sm">
            <span className="text-xs uppercase text-primary/60">ao12</span>
            <span className="tabular-nums text-foreground">{s.best_ao12 ? formatSolveTime(s.best_ao12) : "—"}</span>
          </div>

          <div className="flex w-[25%] shrink-0 items-center justify-end text-xs text-muted-foreground">
            <DateRange start={s.session_start} end={s.session_end} />
          </div>
        </div>
      ))}
    </div>
  );
}
