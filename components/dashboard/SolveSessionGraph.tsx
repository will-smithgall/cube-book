"use client";

import { useEffect, useRef, useState, ReactNode } from "react";
import { useDashboard } from "@/contexts/DashboardContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import SolveTimeLineChart from "./graph/SolveTimeLineChart";
import { GraphPoint, GraphHeaderData } from "@/app/lib/types";

export default function SolveSessionGraph() {
  const { graphData, headerData, graphType, graphLoading, onPointSelect, selectedSolve } = useDashboard();
  const [displayData, setDisplayData] = useState<GraphPoint[]>([]);
  const [displayType, setDisplayType] = useState<string | null>(null);
  const [displayHeader, setDisplayHeader] = useState<GraphHeaderData | null>(null);
  const [displayHeaderType, setDisplayHeaderType] = useState<string | null>(null);
  const [fading, setFading] = useState(false);
  const prevDataRef = useRef<string>("");

  useEffect(() => {
    if (graphLoading) {
      setFading(true);
    } else if (graphData.length > 0) {
      const dataKey = JSON.stringify(graphData.map((d) => d.id));
      if (dataKey !== prevDataRef.current) {
        prevDataRef.current = dataKey;
        const timer = setTimeout(() => {
          setDisplayData(graphData);
          setDisplayType(graphType);
          setDisplayHeader(headerData);
          setDisplayHeaderType(graphType);
          setFading(false);
        }, 150);
        return () => clearTimeout(timer);
      } else {
        setDisplayData(graphData);
        setDisplayType(graphType);
        setDisplayHeader(headerData);
        setDisplayHeaderType(graphType);
        setFading(false);
      }
    } else {
      setDisplayData([]);
      setDisplayHeader(headerData);
      setDisplayHeaderType(graphType);
      setFading(false);
    }
  }, [graphData, graphLoading, graphType, headerData]);

  const formatDate = (date: string | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const renderHeader = (): ReactNode => {
    if (!displayHeader) return null;
    switch (displayHeaderType) {
      case "SESSION":
        return (
          <div className="flex justify-between">
            <span>
              {displayHeader.total_sessions} sessions ({displayHeader.total_solves} solves)
            </span>
            <span>
              {formatDate(displayHeader.start)} - {formatDate(displayHeader.end)}
            </span>
          </div>
        );
      case "SOLVE":
        return (
          <div className="flex justify-between">
            <span>{displayHeader.total_solves} solves</span>
            <span>{formatDate(displayHeader.start)}</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="flex h-[300px] lg:min-h-0 lg:flex-1 flex-col">
      <CardHeader className="border-b border-primary/50 text-right">
        <div className={`transition-opacity duration-300 ease-in-out ${fading ? "opacity-0" : "opacity-100"}`}>
          {renderHeader()}
        </div>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        <div className={`h-full w-full transition-opacity duration-300 ease-in-out ${fading ? "opacity-0" : "opacity-100"}`}>
          {displayData.length > 0 && (
            <SolveTimeLineChart data={displayData} graphType={displayType} onPointSelect={onPointSelect} selectedId={selectedSolve?.id} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
