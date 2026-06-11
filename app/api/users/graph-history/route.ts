import { extractIdFromRequest } from "@/app/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: NextRequest) {
  const userId = extractIdFromRequest(request);
  const params = request.nextUrl.searchParams;
  const history = params.get("history");
  const sessionId = params.get("selected_session") ? parseInt(params.get("selected_session")!) : null;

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

    return await solve(userId, sessionId);
  }

  switch (history) {
    case "SESSIONS":
      return await session(userId);
    case "SOLVES":
      return await solve(userId, sessionId);
  }
}

/**
 * Fetch session data in graph form
 * Lookback of 120 days
 */
const session = async (userId: number) => {
  const sessions = await prisma.session.findMany({
    where: {
      user_id: userId,
    },
    orderBy: {
      session_start: "desc",
    },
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
const solve = async (userId: number, sessionId: number | null) => {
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
    orderBy: {
      solve_date: "desc",
    },
    take: 200,
  });

  const graphData = solves.map((s) => ({
    id: s.id,
    time: s.solve_time,
    penalty: s.penalty,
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
