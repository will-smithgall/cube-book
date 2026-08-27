"use client";

import { useRef, useState, useEffect } from "react";
import { useDashboard } from "@/contexts/DashboardContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Layers, Clock, ChevronDown, Calendar, TrendingUp, BarChart3, Timer, Sigma, XLineTop } from "lucide-react";
import SessionHistory from "./SessionHistory";
import SolveHistory from "./SolveHistory";
import SelectedSessionOverlay from "./SelectedSessionOverlay";

export default function HistoryView() {
  const {
    user,
    historyMode,
    setHistoryMode,
    sessions,
    solves,
    dataCursor,
    getSessions,
    getSolves,
    historyLoading,
    selectedSession,
    setSelectedSession,
    selectedSolve,
    filterMode,
    setFilterMode,
  } = useDashboard();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [historyDropdownOpen, setHistoryDropdownOpen] = useState<boolean>(false);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState<boolean>(false);

  if (!user) return null;

  const getPrependedIconHistory = () => {
    switch (historyMode) {
      case "SESSIONS":
        return <Layers />;
      case "SOLVES":
        return <Clock />;
    }
  };

  const getPrependedIconFilter = () => {
    switch (filterMode) {
      case "DATE":
        return <Calendar />;
      case "AO5":
        return <TrendingUp />;
      case "AO12":
        return <BarChart3 />;
      case "SOLVE TIME":
        return <Timer />;
      case "TOTAL SOLVES":
        return <Sigma />;
      case "AVERAGE":
        return <XLineTop />;
    }
  };

  const getHeaderText = () => {
    const total = historyMode === "SOLVES" ? user.solve_count : user.session_count;
    return (
      <div className="flex items-center gap-2">
        <span className="text-primary [&_svg]:h-4 [&_svg]:w-4">{getPrependedIconHistory()}</span>
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-foreground">{total}</span>
          <span className="text-sm uppercase tracking-wider">{historyMode}</span>
        </div>
      </div>
    );
  };

  const renderHistoryContent = () => {
    switch (historyMode) {
      case "SESSIONS":
        return <SessionHistory key={filterMode} sessions={sessions} />;
      case "SOLVES":
        return <SolveHistory key={filterMode} solves={solves} />;
    }
  };

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element || historyLoading || dataCursor === null) return;
    if (element.scrollTop + element.clientHeight >= element.scrollHeight - 50) {
      historyMode === "SESSIONS" ? getSessions() : getSolves();
    }
  };

  useEffect(() => {
    if (!selectedSolve || !scrollRef.current) return;
    const el = scrollRef.current.querySelector(`[data-solve-id="${selectedSolve.id}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedSolve]);

  return (
    <Card className="flex h-[400px] lg:h-full flex-col gap-0 overflow-hidden pb-0">
      <CardHeader className="border-b border-primary/50">
        <div className="flex min-w-0 items-center justify-between flex-wrap gap-2">
          <div>{getHeaderText()}</div>
          <div className="flex gap-2">
            {/* FILTER OPTIONS */}
            <DropdownMenu open={filterDropdownOpen} onOpenChange={setFilterDropdownOpen}>
              <DropdownMenuTrigger asChild className="hover:cursor-pointer">
                <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary">
                  {getPrependedIconFilter()}
                  {filterMode}
                  <ChevronDown className={`h-3 w-3 transition-transform ${filterDropdownOpen ? "rotate-180" : ""}`} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="ring-1 ring-primary/50">
                <DropdownMenuGroup>
                  {historyMode === "SESSIONS" ? (
                    <>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("AO5")}
                        className={`text-primary/70 ${filterMode === "AO5" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <TrendingUp />
                        AO5
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("AO12")}
                        className={`text-primary/70 ${filterMode === "AO12" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <BarChart3 />
                        AO12
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("TOTAL SOLVES")}
                        className={`text-primary/70 ${filterMode === "TOTAL SOLVES" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <Sigma />
                        TOTAL SOLVES
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("AVERAGE")}
                        className={`text-primary/70 ${filterMode === "AVERAGE" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <XLineTop />
                        AVERAGE
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("DATE")}
                        className={`text-primary/70 ${filterMode === "DATE" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <Calendar />
                        SESSION DATE
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("SOLVE TIME")}
                        className={`text-primary/70 ${filterMode === "SOLVE TIME" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <Timer />
                        SOLVE TIME
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setFilterMode("DATE")}
                        className={`text-primary/70 ${filterMode === "DATE" ? "bg-primary/10 text-primary" : ""}`}
                      >
                        <Calendar />
                        SOLVE DATE
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* HISTORY OPTIONS */}
            <DropdownMenu open={historyDropdownOpen} onOpenChange={setHistoryDropdownOpen}>
              <DropdownMenuTrigger asChild className="hover:cursor-pointer">
                <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary">
                  {getPrependedIconHistory()}
                  {historyMode}
                  <ChevronDown className={`h-3 w-3 transition-transform ${historyDropdownOpen ? "rotate-180" : ""}`} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="ring-1 ring-primary/50">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => setHistoryMode("SESSIONS")}
                    className={`text-primary/70 ${historyMode === "SESSIONS" ? "bg-primary/10 text-primary" : ""}`}
                  >
                    <Layers />
                    SESSIONS
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setHistoryMode("SOLVES")}
                    className={`text-primary/70 ${historyMode === "SOLVES" ? "bg-primary/10 text-primary" : ""}`}
                  >
                    <Clock />
                    SOLVES
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <div className="relative min-h-0 flex-1">
        {selectedSession && <SelectedSessionOverlay session={selectedSession} onClose={() => setSelectedSession(null)} />}
        <CardContent ref={scrollRef} onScroll={handleScroll} className="absolute inset-0 overflow-y-auto p-0">
          {renderHistoryContent()}
        </CardContent>
      </div>
    </Card>
  );
}
