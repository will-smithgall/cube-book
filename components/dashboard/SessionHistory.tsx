import { Session } from "@/app/lib/types";
import { formatSolveTime, formatDate } from "@/app/lib/utils";
import { Dispatch, SetStateAction } from "react";

export default function SessionHistory({
  sessions,
  selectedSession,
  setSelectedSession,
}: {
  sessions: Session[];
  selectedSession: Session | null;
  setSelectedSession: Dispatch<SetStateAction<Session | null>>;
}) {
  return (
    <div>
      {sessions.map((s) => (
        <div
          key={s.id}
          className={`flex h-[44px] hover:cursor-pointer items-center border-b border-primary/50 px-4 ${selectedSession?.id === s.id ? "bg-primary/20" : "hover:bg-foreground/[0.04]"}`}
          onClick={() => setSelectedSession(s)}
        >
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
            {formatDate(s.session_start)}
          </div>
        </div>
      ))}
    </div>
  );
}
