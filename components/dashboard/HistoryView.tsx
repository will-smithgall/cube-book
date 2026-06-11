"use client";

import React, { useState, useEffect, useRef, Dispatch, SetStateAction } from "react";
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
import SelectedSessionOverlay from "./SelectedSessionOverlay";
import { AuthError } from "@/app/lib/auth";

import { fetchSessionHistory, fetchSolveHistory } from "@/app/lib/users";

export default function HistoryView({
  user,
  setRefetchProfile,
  historyMode,
  setHistoryMode,
  selectedSession,
  setSelectedSession,
  sessions,
  setSessions,
}: {
  user: User;
  setRefetchProfile: Dispatch<SetStateAction<boolean>>;
  historyMode: string;
  setHistoryMode: Dispatch<SetStateAction<string>>;
  selectedSession: Session | null;
  setSelectedSession: Dispatch<SetStateAction<Session | null>>;
  sessions: Session[];
  setSessions: Dispatch<SetStateAction<Session[]>>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [dataCursor, setDataCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [solves, setSolves] = useState<Solve[]>([]);
  const [fetchFreshHistory, setFetchFreshHistory] = useState<boolean>(false);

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
        return (
          <SessionHistory sessions={sessions} selectedSession={selectedSession} setSelectedSession={setSelectedSession} />
        );
      case "SOLVES":
        return <SolveHistory solves={solves} />;
    }
  };

  const fetchActiveData = async () => {
    switch (historyMode) {
      case "SESSIONS":
        getSessions();
        break;
      case "SOLVES":
        getSolves();
        break;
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);

    const token = localStorage.getItem("cubebook-auth") || "";

    const res = await fetch("/api/users/import-session", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!res.ok) {
      console.log("Failed to import sessoin");
      // want to show a toast of some kind here

      if (res.status === 401) {
        router.push("/");
        setLoading(false);
        return;
      }
    }

    // refetch fresh session/solve data and profile data
    setSessions([]);
    setSolves([]);
    setDataCursor(null);
    setFetchFreshHistory(true);
    setRefetchProfile(true);
    setLoading(false);
  };

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element || loading || dataCursor === null) return;

    if (element.scrollTop + element.clientHeight >= element.scrollHeight - 50) {
      historyMode === "SESSIONS" ? getSessions() : getSolves();
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    setFetchFreshHistory(false);
    fetchActiveData();
  }, [historyMode, fetchFreshHistory]);

  return (
    <Card className="flex h-full flex-col gap-0 overflow-hidden pb-0">
      <CardHeader className="border-b border-primary/50">
        <div className="flex min-w-0 items-center justify-between">
          <div>{getHeaderText()}</div>
          <div className="flex items-end gap-2">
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
                    onClick={() => {
                      setDataCursor(null);
                      setSelectedSession(null);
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
                      setSelectedSession(null);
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
            <Button
              variant="ghost"
              className="border-0 ring-1 ring-primary/50 text-primary hover:cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <FileUp />
              IMPORT SESSION
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                disabled={loading}
                onChange={handleFileUpload}
              />
            </Button>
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
