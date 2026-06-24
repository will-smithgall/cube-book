import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { useDashboard } from "@/contexts/DashboardContext";
import CubeScene from "@/components/dashboard/cube-render/CubeScene";
import { formatSolveTime } from "@/app/lib/utils";

export default function SolveSessionDetail() {
  const { selectedSolve } = useDashboard();
  const moves = useMemo(
    () => selectedSolve?.scramble?.split(" ").filter(Boolean) ?? [],
    [selectedSolve?.id],
  );

  if (!selectedSolve) {
    return (
      <Card className="flex min-h-0 flex-1 items-center justify-center">
        <span className="text-xs text-muted-foreground">Select a solve to view details</span>
      </Card>
    );
  }

  const penaltyLabel = selectedSolve.penalty === "DNF" ? "DNF" : selectedSolve.penalty === "PLUS_TWO" ? "+2" : null;

  return (
    <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1">
        {/* Cube render */}
        <div className="flex w-56 shrink-0 items-center justify-center border-r border-primary/50">
          <div className="h-48 w-48">
            <CubeScene moves={moves} />
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-1 flex-col justify-center gap-1 px-6">
          {/* Big time */}
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-medium tracking-tight text-primary">
              {formatSolveTime(selectedSolve.solve_time)}
            </span>
            {penaltyLabel && (
              <span
                className={`text-sm font-medium ${selectedSolve.penalty === "DNF" ? "text-destructive" : "text-yellow-400"}`}
              >
                {penaltyLabel}
              </span>
            )}
          </div>

          {/* Date */}
          <span className="text-xs text-muted-foreground">
            {new Date(selectedSolve.solve_date).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </span>

          {/* Scramble */}
          <div className="mt-2 border-t border-primary/20 pt-2">
            <p className="font-mono text-lg leading-relaxed text-primary">{selectedSolve.scramble}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
