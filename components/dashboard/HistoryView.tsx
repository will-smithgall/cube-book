"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Session, Solve } from "@/app/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Layers, Clock, ChevronDown, FileUp } from "lucide-react";
import SessionHistory from "./SessionHistory";
import SolveHistory from "./SolveHistory";
import { AuthError } from "@/app/lib/auth";

import { fetchSessionHistory, fetchSolveHistory } from "@/app/lib/users";

export default function HistoryView({ user }: { user: User }) {
  const router = useRouter();
  const [historyMode, setHistoryMode] = useState<string>("SESSIONS"); //Sessions or Solves
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [dataCursor, setDataCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [solves, setSolves] = useState<Solve[]>([]);

  const getHeaderText = () => {
    let total = user.session_count;

    if (historyMode === "SOLVES") {
      total = user.solve_count;
    }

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

  const getPrependedIcon = () => {
    switch (historyMode) {
      case "SESSIONS":
        return <Layers />;
      case "SOLVES":
        return <Clock />;
    }
  };

  const renderHistoryContent = () => {
    switch (historyMode) {
      case "SESSIONS":
        return <SessionHistory sessions={sessions} />;
      case "SOLVES":
        return <SolveHistory solves={solves} />;
    }
  };

  const getSessions = async () => {
    setLoading(true);

    try {
      const { sessions, nextCursor } = await fetchSessionHistory(dataCursor);

      setDataCursor(nextCursor);
      setSessions((prev) => {
        const existing = new Set(prev.map((s) => s.id));
        const newSessions = sessions.filter((s: Session) => !existing.has(s.id));
        return [...prev, ...newSessions];
      });
    } catch (error) {
      console.log("Failed to get session history: ", { error });

      if (error instanceof AuthError) {
        router.push("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const getSolves = async () => {
    setLoading(true);

    try {
      const { solves, nextCursor } = await fetchSolveHistory(dataCursor);

      setDataCursor(nextCursor);
      setSolves((prev) => {
        const existing = new Set(prev.map((s) => s.id));
        const newSolves = solves.filter((s: Solve) => !existing.has(s.id));
        return [...prev, ...newSolves];
      });
    } catch (error) {
      console.log("Failed to get solve history: ", { error });

      if (error instanceof AuthError) {
        router.push("/");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    switch (historyMode) {
      case "SESSIONS":
        getSessions();
        break;
      case "SOLVES":
        getSolves();
        break;
    }
  }, [historyMode]);

  return (
    <Card className="flex w-[35%] flex-1 gap-0 pb-0">
      <CardHeader className="border-b border-primary/50">
        <div className="flex min-w-0 items-center justify-between">
          <div>{getHeaderText()}</div>
          <div className="flex items-end gap-2">
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary">
                  {getPrependedIcon()}
                  {historyMode}
                  <ChevronDown className={`h-3 w-3 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="ring-1 ring-primary/50">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => {
                      setDataCursor(null);
                      setHistoryMode("SESSIONS");
                    }}
                    className={`text-primary/70 ${historyMode === "SESSIONS" ? "bg-primary/10 text-primary" : ""}`}
                  >
                    <Layers />
                    SESSIONS
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setDataCursor(null);
                      setHistoryMode("SOLVES");
                    }}
                    className={`text-primary/70 ${historyMode === "SOLVES" ? "bg-primary/10 text-primary" : ""}`}
                  >
                    <Clock />
                    SOLVES
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary">
              <FileUp />
              IMPORT SESSION
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">{renderHistoryContent()}</CardContent>
    </Card>
  );
}
