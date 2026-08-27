import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { useDashboard } from "@/contexts/DashboardContext";
import CubeScene from "@/components/dashboard/cube-render/CubeScene";
import { formatSolveTime } from "@/app/lib/utils";

export default function SolveSessionDetail() {
  const { selectedSolve, user } = useDashboard();
  const moves = useMemo(
    () => selectedSolve?.scramble?.split(" ").filter(Boolean) ?? [],
    [selectedSolve?.id],
  );

  const penaltyLabel = selectedSolve?.penalty === "DNF" ? "DNF" : selectedSolve?.penalty === "PLUS_TWO" ? "+2" : null;

  return (
    <Card className="flex h-[350px] lg:min-h-0 lg:flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {!selectedSolve ? (
          <div className="flex flex-1 items-center justify-center">
            <span className="text-xs text-muted-foreground">Select a solve to view details</span>
          </div>
        ) : (
          <>
            {/* Cube render */}
            <div className="flex h-36 w-full shrink-0 items-center justify-center border-b border-primary/50 lg:h-auto lg:w-56 lg:border-b-0 lg:border-r">
              <div className="h-32 w-32 lg:h-48 lg:w-48">
                <CubeScene key={selectedSolve.id} moves={moves} />
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-1 flex-col justify-center gap-1 px-6">
              {/* Big time */}
              <div className="flex items-center gap-3">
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
                {selectedSolve.id === user?.pb_solve_id && (
                  <span className="inline-flex items-center bg-primary px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-primary-foreground shadow-[0_0_10px_oklch(0.7_0.2_290_/_0.4)]">
                    PB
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
          </>
        )}
      </div>
    </Card>
  );
}
