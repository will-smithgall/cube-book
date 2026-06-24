"use client";

import { useEffect, useRef, useState } from "react";
import { Session, Solve } from "@/app/lib/types";
import { fetchSessionSolves } from "@/app/lib/users";
import { useDashboard } from "@/contexts/DashboardContext";
import { formatDate, formatSolveTime } from "@/app/lib/utils";
import { X } from "lucide-react";
import SolveHistory from "./SolveHistory";

export default function SelectedSessionOverlay({ session, onClose }: { session: Session; onClose: () => void }) {
  const { selectedSolve } = useDashboard();
  const [solves, setSolves] = useState<Solve[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadSolves = async (c: number | null) => {
    setLoading(true);
    const { solves: newSolves, nextCursor } = await fetchSessionSolves(session.id, c);
    setSolves((prev) => {
      const existing = new Set(prev.map((s) => s.id));
      return [...prev, ...newSolves.filter((s: Solve) => !existing.has(s.id))];
    });
    setCursor(nextCursor);
    setLoading(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    setSolves([]);
    setCursor(null);
    loadSolves(null);
  }, [session.id]);

  useEffect(() => {
    if (!selectedSolve || !scrollRef.current) return;
    const el = scrollRef.current.querySelector(`[data-solve-id="${selectedSolve.id}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedSolve]);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 200);
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || loading || cursor === null) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) {
      loadSolves(cursor);
    }
  };

  return (
    <div
      className={`absolute inset-0 z-10 flex flex-col bg-card duration-400 ease-in-out ${
        closing ? "animate-out slide-out-to-bottom-4 fade-out" : "animate-in slide-in-from-bottom-4 fade-in"
      }`}
    >
      <div className="flex items-center justify-between border-b border-primary/50 px-4 py-3">
        <span className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{session.total_solves}</span> solve
          {session.total_solves !== 1 ? "s" : ""}
          {session.session_average && (
            <>
              {" "}
              · <span className="font-medium text-foreground">{formatSolveTime(session.session_average)}</span> avg
            </>
          )}
          <>
            {" "}
            · <span className="font-medium">{new Date(session.session_start).toLocaleDateString("en-US")}</span>
          </>
        </span>
        <button
          onClick={handleClose}
          className="rounded-none p-1 text-muted-foreground ring-1 ring-primary/50 hover:text-foreground hover:cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div ref={scrollRef} onScroll={handleScroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {solves.length > 0 && <SolveHistory solves={solves} />}
      </div>
    </div>
  );
}
