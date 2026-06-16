"use client";

import { useRef, useState } from "react";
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
import { Layers, Clock, ChevronDown } from "lucide-react";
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
  } = useDashboard();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!user) return null;

  const getPrependedIcon = () => {
    switch (historyMode) {
      case "SESSIONS":
        return <Layers />;
      case "SOLVES":
        return <Clock />;
    }
  };

  const getHeaderText = () => {
    const total = historyMode === "SOLVES" ? user.solve_count : user.session_count;
    return (
      <div className="flex items-center gap-2">
        <span className="text-primary [&_svg]:h-4 [&_svg]:w-4">{getPrependedIcon()}</span>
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
        return (
          <SessionHistory sessions={sessions} selectedSession={selectedSession} setSelectedSession={setSelectedSession} />
        );
      case "SOLVES":
        return <SolveHistory solves={solves} />;
    }
  };

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element || historyLoading || dataCursor === null) return;
    if (element.scrollTop + element.clientHeight >= element.scrollHeight - 50) {
      historyMode === "SESSIONS" ? getSessions() : getSolves();
    }
  };

  return (
    <Card className="flex h-full flex-col gap-0 overflow-hidden pb-0">
      <CardHeader className="border-b border-primary/50">
        <div className="flex min-w-0 items-center justify-between">
          <div>{getHeaderText()}</div>
          <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
            <DropdownMenuTrigger asChild className="hover:cursor-pointer">
              <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary">
                {getPrependedIcon()}
                {historyMode}
                <ChevronDown className={`h-3 w-3 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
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
