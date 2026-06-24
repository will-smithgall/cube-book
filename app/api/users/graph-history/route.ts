import { extractIdFromRequest } from "@/app/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: NextRequest) {
  const userId = extractIdFromRequest(request);
  const params = request.nextUrl.searchParams;
  const history = params.get("history");
  const sessionId = params.get("selected_session") ? parseInt(params.get("selected_session")!) : null;
  const filter = params.get("filter") ?? "DATE";

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  if (!history) {
    return NextResponse.json({ error: "Missing history type" }, { status: 400 });
  }

  if (sessionId) {
    const sessionOwner = await prisma.session.findFirst({
      where: { id: sessionId, user_id: userId },
      select: { id: true },
    });

    if (!sessionOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return await solve(userId, sessionId, filter);
  }

  switch (history) {
    case "SESSIONS":
      return await session(userId, filter);
    case "SOLVES":
      return await solve(userId, sessionId, filter);
  }
}

const SESSION_ORDER_BY: Record<string, Record<string, "asc" | "desc">> = {
  AO5: { best_ao5: "asc" },
  AO12: { best_ao12: "asc" },
  AVERAGE: { session_average: "asc" },
  "TOTAL SOLVES": { total_solves: "desc" },
  DATE: { session_start: "desc" },
};

const SOLVE_ORDER_BY: Record<string, Record<string, "asc" | "desc">> = {
  "SOLVE TIME": { solve_time: "asc" },
  DATE: { solve_date: "desc" },
};

/**
 * Fetch session data in graph form
 * Lookback of 120 days
 */
const session = async (userId: number, filter: string) => {
  const sessions = await prisma.session.findMany({
    where: {
      user_id: userId,
    },
    orderBy: SESSION_ORDER_BY[filter] ?? SESSION_ORDER_BY.DATE,
    take: 120,
  });

  const graphData = sessions.map((s) => ({
    id: s.id,
    time: s.session_average,
    total_solves: s.total_solves,
    best_ao5: s.best_ao5,
    best_ao12: s.best_ao12,
  })).reverse();

  // get card header data
  const totalSessions = sessions.length;
  const totalSolves = sessions.reduce((acc, curr) => acc + curr.total_solves, 0);
  const startDate = sessions[sessions.length - 1]?.session_start ?? null;
  const endDate = sessions[0]?.session_start ?? null;

  const cardHeader = {
    total_sessions: totalSessions,
    total_solves: totalSolves,
    start: startDate,
    end: endDate,
    header_type: "SESSION",
  };

  return NextResponse.json({ graph_data: graphData, header_data: cardHeader, graph_type: "SESSION" });
};

/**
 * Fetch solve data FROM session in graph form
 * No limit on total solves
 */
const solve = async (userId: number, sessionId: number | null, filter: string) => {
  const whereClause = sessionId
    ? {
        session_id: sessionId,
      }
    : {
        session: {
          user_id: userId,
        },
      };

  const solves = await prisma.solve.findMany({
    where: whereClause,
    orderBy: SOLVE_ORDER_BY[filter] ?? SOLVE_ORDER_BY.DATE,
    take: 200,
  });

  const graphData = solves.map((s) => ({
    id: s.id,
    time: s.solve_time,
    scramble: s.scramble,
    penalty: s.penalty,
    session_id: s.session_id,
    solve_date: s.solve_date,
  })).reverse();

  // card header data
  const totalSolves = solves.length;
  const startDate = solves[solves.length - 1]?.solve_date ?? null;
  const endDate = solves[0]?.solve_date ?? null;

  const cardHeader = {
    total_solves: totalSolves,
    start: startDate,
    end: endDate,
  };

  return NextResponse.json({ graph_data: graphData, header_data: cardHeader, graph_type: "SOLVE" });
};
