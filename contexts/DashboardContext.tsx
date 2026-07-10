"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { User, Session, Solve, GraphPoint, GraphHeaderData } from "@/app/lib/types";
import { fetchUser, fetchSessionHistory, fetchSolveHistory, fetchGraphData } from "@/app/lib/users";
import { AuthError } from "@/app/lib/auth";
import { toast } from "sonner";
import { useTransition } from "@/contexts/TransitionContext";

interface PbAchievement {
  type: "pb" | "ao5" | "ao12";
  value: number;
}

interface DashboardContextType {
  user: User | null;
  loading: boolean;
  historyMode: string;
  setHistoryMode: (mode: string) => void;
  sessions: Session[];
  solves: Solve[];
  dataCursor: number | null;
  getSessions: () => Promise<void>;
  getSolves: () => Promise<void>;
  historyLoading: boolean;
  setSelectedSession: (session: Session | null) => void;
  graphData: GraphPoint[];
  headerData: GraphHeaderData | null;
  graphType: string | null;
  graphLoading: boolean;
  onPointSelect: (id: number) => void;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  importLoading: boolean;
  selectedSession: Session | null;
  filterMode: string;
  setFilterMode: (mode: string) => void;
  selectedSolve: Solve | null;
  setSelectedSolve: (solve: Solve | null) => void;
  pbAchievements: PbAchievement[];
  clearPbAchievements: () => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { endTransition } = useTransition();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [historyMode, setHistoryModeRaw] = useState("SESSIONS");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [solves, setSolves] = useState<Solve[]>([]);
  const [dataCursor, setDataCursor] = useState<number | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [fetchFresh, setFetchFresh] = useState(false);

  const [graphData, setGraphData] = useState<GraphPoint[]>([]);
  const [headerData, setHeaderData] = useState<GraphHeaderData | null>(null);
  const [graphType, setGraphType] = useState<string | null>(null);
  const [graphLoading, setGraphLoading] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  const [importLoading, setImportLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [selectedSolve, setSelectedSolve] = useState<Solve | null>(null);
  const [pbAchievements, setPbAchievements] = useState<PbAchievement[]>([]);

  const [filterMode, setFilterModeRaw] = useState("DATE");

  const clearPbAchievements = () => setPbAchievements([]);

  const getUser = async () => {
    setLoading(true);

    try {
      const user = await fetchUser();
      setUser(user);
    } catch (error) {
      if (error instanceof AuthError) {
        toast.error("Reauthentication required", { position: "top-right" });

        router.push("/");
      }
    } finally {
      setLoading(false);
      endTransition();
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  const setHistoryMode = (mode: string) => {
    setDataCursor(null);
    setSelectedSession(null);
    setSelectedSolve(null);
    setFilterMode("DATE");
    setHistoryModeRaw(mode);
  };

  const setFilterMode = (mode: string) => {
    setSessions([]);
    setSolves([]);
    setDataCursor(null);
    setSelectedSession(null);
    setSelectedSolve(null);
    setFilterModeRaw(mode);
  };

  const getSessions = async () => {
    setHistoryLoading(true);

    try {
      const { sessions: newSessions, nextCursor } = await fetchSessionHistory(dataCursor, filterMode);

      setDataCursor(nextCursor);
      setSessions((prev) => {
        const existing = new Set(prev.map((s) => s.id));
        return [...prev, ...newSessions.filter((s: Session) => !existing.has(s.id))];
      });
    } catch (error) {
      if (error instanceof AuthError) {
        toast.error("Reauthentication required", { position: "top-right" });

        router.push("/");
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const getSolves = async () => {
    setHistoryLoading(true);

    try {
      const { solves: newSolves, nextCursor } = await fetchSolveHistory(dataCursor, filterMode);

      setDataCursor(nextCursor);
      setSolves((prev) => {
        const existing = new Set(prev.map((s) => s.id));
        return [...prev, ...newSolves.filter((s: Solve) => !existing.has(s.id))];
      });
    } catch (error) {
      if (error instanceof AuthError) {
        toast.error("Reauthentication required", { position: "top-right" });

        router.push("/");
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    setFetchFresh(false);
    if (historyMode === "SESSIONS") {
      getSessions();
    } else {
      getSolves();
    }
  }, [historyMode, filterMode, fetchFresh, user]);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchData = async () => {
      setGraphLoading(true);

      try {
        const { graph_data, header_data, graph_type } = await fetchGraphData(
          historyMode,
          selectedSession?.id ?? null,
          filterMode,
        );
        if (controller.signal.aborted) {
          return;
        }

        setGraphData(graph_data);
        setHeaderData(header_data);
        setGraphType(graph_type);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (error instanceof AuthError) {
          toast.error("Reauthentication required", { position: "top-right" });

          router.push("/");
        }
      } finally {
        if (!controller.signal.aborted) {
          setGraphLoading(false);
        }
      }
    };

    if (user) {
      fetchData();
    }
    return () => controller.abort();
  }, [historyMode, selectedSession, filterMode, fetchFresh, user]);

  const onPointSelect = (id: number) => {
    if (graphType === "SESSION") {
      setSelectedSession(sessions.find((s) => s.id === id) ?? null);
    } else if (graphType === "SOLVE") {
      const point = graphData.find((p) => p.id === id);

      if (point) {
        setSelectedSolve({
          id: point.id,
          solve_time: point.time!,
          scramble: point.scramble!,
          penalty: point.penalty ?? "NONE",
          session_id: point.session_id!,
          solve_date: point.solve_date!,
        });
      }
    }
  };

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
      let errorText = "Failed to process session upload";

      if (res.status === 401) {
        router.push("/");
        setImportLoading(false);
      }

      if (res.status === 409) {
        errorText = "This session has already been uploaded!";
      }

      toast.error(errorText, { position: "top-right" });
      setImportLoading(false);
      return;
    }

    const body = await res.json();

    // Check for PB achievements
    const achievements: PbAchievement[] = [];
    if (body.pb) achievements.push({ type: "pb", value: body.pb.solve_time });
    if (body.ao5_pb) achievements.push({ type: "ao5", value: body.ao5_pb });
    if (body.ao12_pb) achievements.push({ type: "ao12", value: body.ao12_pb });

    // Reset and refetch everything
    setSessions([]);
    setSolves([]);
    setDataCursor(null);
    setFetchFresh(true);
    setImportLoading(false);
    getUser(); // refresh profile stats

    if (achievements.length > 0) {
      setPbAchievements(achievements);
    }

    toast.success(
      `Processed session from ${new Date(body.session_start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
      { position: "top-right" },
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
        filterMode,
        setFilterMode,
        selectedSolve,
        setSelectedSolve,
        pbAchievements,
        clearPbAchievements,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
