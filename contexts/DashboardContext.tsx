"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { User, Session, Solve, GraphPoint, GraphHeaderData } from "@/app/lib/types";
import { fetchUser, fetchSessionHistory, fetchSolveHistory, fetchGraphData } from "@/app/lib/users";
import { AuthError } from "@/app/lib/auth";
import { toast } from "sonner";

interface DashboardContextType {
  // User
  user: User | null;
  loading: boolean;

  // History mode
  historyMode: string;
  setHistoryMode: (mode: string) => void;

  // Sessions & solves
  sessions: Session[];
  solves: Solve[];
  dataCursor: number | null;
  getSessions: () => Promise<void>;
  getSolves: () => Promise<void>;
  historyLoading: boolean;

  // Selected session
  selectedSession: Session | null;
  setSelectedSession: (session: Session | null) => void;

  // Graph
  graphData: GraphPoint[];
  headerData: GraphHeaderData | null;
  graphType: string | null;
  graphLoading: boolean;
  onPointSelect: (id: number) => void;

  // Import
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  importLoading: boolean;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  // User
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // History
  const [historyMode, setHistoryModeRaw] = useState("SESSIONS");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [solves, setSolves] = useState<Solve[]>([]);
  const [dataCursor, setDataCursor] = useState<number | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [fetchFresh, setFetchFresh] = useState(false);

  // Selection
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  // Graph
  const [graphData, setGraphData] = useState<GraphPoint[]>([]);
  const [headerData, setHeaderData] = useState<GraphHeaderData | null>(null);
  const [graphType, setGraphType] = useState<string | null>(null);
  const [graphLoading, setGraphLoading] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  // Import
  const [importLoading, setImportLoading] = useState(false);

  // --- Fetch user ---
  const getUser = async () => {
    setLoading(true);
    try {
      const u = await fetchUser();
      setUser(u);
    } catch (error) {
      if (error instanceof AuthError) router.push("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  // --- History mode switch ---
  const setHistoryMode = (mode: string) => {
    setDataCursor(null);
    setSelectedSession(null);
    setHistoryModeRaw(mode);
  };

  // --- Fetch sessions ---
  const getSessions = async () => {
    setHistoryLoading(true);
    try {
      const { sessions: newSessions, nextCursor } = await fetchSessionHistory(dataCursor);
      setDataCursor(nextCursor);
      setSessions((prev) => {
        const existing = new Set(prev.map((s) => s.id));
        return [...prev, ...newSessions.filter((s: Session) => !existing.has(s.id))];
      });
    } catch (error) {
      if (error instanceof AuthError) router.push("/");
    } finally {
      setHistoryLoading(false);
    }
  };

  // --- Fetch solves ---
  const getSolves = async () => {
    setHistoryLoading(true);
    try {
      const { solves: newSolves, nextCursor } = await fetchSolveHistory(dataCursor);
      setDataCursor(nextCursor);
      setSolves((prev) => {
        const existing = new Set(prev.map((s) => s.id));
        return [...prev, ...newSolves.filter((s: Solve) => !existing.has(s.id))];
      });
    } catch (error) {
      if (error instanceof AuthError) router.push("/");
    } finally {
      setHistoryLoading(false);
    }
  };

  // --- Fetch active history on mode change or fresh fetch ---
  useEffect(() => {
    if (!user) return;
    setFetchFresh(false);
    if (historyMode === "SESSIONS") getSessions();
    else getSolves();
  }, [historyMode, fetchFresh, user]);

  // --- Fetch graph data ---
  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchData = async () => {
      setGraphLoading(true);
      try {
        const { graph_data, header_data, graph_type } = await fetchGraphData(historyMode, selectedSession?.id ?? null);
        if (controller.signal.aborted) return;
        setGraphData(graph_data);
        setHeaderData(header_data);
        setGraphType(graph_type);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof AuthError) router.push("/");
      } finally {
        if (!controller.signal.aborted) setGraphLoading(false);
      }
    };

    if (user) fetchData();
    return () => controller.abort();
  }, [historyMode, selectedSession, fetchFresh, user]);

  // --- Point select on graph ---
  const onPointSelect = (id: number) => {
    if (graphType === "SESSION") {
      setSelectedSession(sessions.find((s) => s.id === id) ?? null);
    }
  };

  // --- File upload ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);

    const token = localStorage.getItem("cubebook-auth") || "";
    const res = await fetch("/api/users/import-session", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!res.ok) {
      toast.error("Failed to process session upload", { position: "top-right" });

      if (res.status === 401) {
        router.push("/");
        setImportLoading(false);
        return;
      }
    }

    const body = await res.json();

    // Reset and refetch everything
    setSessions([]);
    setSolves([]);
    setDataCursor(null);
    setFetchFresh(true);
    setImportLoading(false);
    getUser(); // refresh profile stats

    toast.success(
      `Processed session from ${new Date(body.session_start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
    );
  };

  return (
    <DashboardContext.Provider
      value={{
        user,
        loading,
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
        graphData,
        headerData,
        graphType,
        graphLoading,
        onPointSelect,
        handleFileUpload,
        importLoading,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
