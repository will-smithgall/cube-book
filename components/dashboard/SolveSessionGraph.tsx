"use client";

import { useDashboard } from "@/contexts/DashboardContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import SolveTimeLineChart from "./graph/SolveTimeLineChart";

export default function SolveSessionGraph() {
  const { graphData, headerData, graphType, graphLoading, onPointSelect, selectedSolve } = useDashboard();

  const formatDate = (date: string | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const renderHeader = () => {
    if (!headerData) return null;
    switch (graphType) {
      case "SESSION":
        return (
          <div className="flex justify-between">
            <span>
              {headerData.total_sessions} sessions ({headerData.total_solves} solves)
            </span>
            <span>
              {formatDate(headerData.start)} - {formatDate(headerData.end)}
            </span>
          </div>
        );
      case "SOLVE":
        return (
          <div className="flex justify-between">
            <span>{headerData.total_solves} solves</span>
            <span>{formatDate(headerData.start)}</span>
          </div>
        );
    }
  };

  return (
    <Card className="flex min-h-0 flex-1 flex-col">
      <CardHeader className="border-b border-primary/50 text-right">{headerData && renderHeader()}</CardHeader>
      <CardContent className="min-h-0 flex-1">
        {!graphLoading && graphData.length > 0 && (
          <SolveTimeLineChart data={graphData} graphType={graphType} onPointSelect={onPointSelect} selectedId={selectedSolve?.id} />
        )}
      </CardContent>
    </Card>
  );
}
