"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import SolveTimeLineChart from "./graph/SolveTimeLineChart";
import { fetchGraphData } from "@/app/lib/users";
import { AuthError } from "@/app/lib/auth";
import { useRouter } from "next/navigation";
import { GraphPoint, GraphHeaderData } from "@/app/lib/types";

export default function SolveSessionGraph({
  historyMode,
  selectedSession,
  onPointSelect,
}: {
  historyMode: string;
  selectedSession: number | null;
  onPointSelect?: (id: number) => void;
}) {
  const router = useRouter();
  const [graphData, setGraphData] = useState<GraphPoint[]>([]);
  const [headerData, setHeaderData] = useState<GraphHeaderData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [graphType, setGraphType] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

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

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchData = async () => {
      setLoading(true);
      try {
        const { graph_data, header_data, graph_type } = await fetchGraphData(historyMode, selectedSession);
        if (controller.signal.aborted) return;
        setGraphData(graph_data);
        setHeaderData(header_data);
        setGraphType(graph_type);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.log("Failed to fetch graph data: ", { error });
        if (error instanceof AuthError) {
          router.push("/");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [historyMode, selectedSession]);

  const formatDate = (date: string | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card className="flex min-h-0 flex-1 flex-col">
      <CardHeader className="border-b border-primary/50 text-right">{headerData && renderHeader()}</CardHeader>
      <CardContent className="min-h-0 flex-1">
        {!loading && graphData.length > 0 && (
          <SolveTimeLineChart data={graphData} graphType={graphType} onPointSelect={onPointSelect} />
        )}
      </CardContent>
    </Card>
  );
}
