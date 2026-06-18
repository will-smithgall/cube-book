import { extractIdFromRequest } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const ORDER_BY: Record<string, Record<string, "asc" | "desc">> = {
  AO5: { best_ao5: "asc" },
  AO12: { best_ao12: "asc" },
  AVERAGE: { session_average: "asc" },
  "TOTAL SOLVES": { total_solves: "desc" },
  DATE: { session_start: "desc" },
};

export async function POST(request: Request) {
  const userId = extractIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  const { cursor, filter } = await request.json();
  const PAGE_SIZE = 50;
  const useCursor = filter === "DATE" || !filter;
  const orderBy = ORDER_BY[filter] ?? ORDER_BY.DATE;

  const sessions = await prisma.session.findMany({
    where: { user_id: userId },
    orderBy: orderBy,
    take: PAGE_SIZE,
    ...(useCursor && cursor ? { cursor: { id: cursor }, skip: 1 } : !useCursor && cursor ? { skip: cursor } : {}),
  });

  const nextCursor =
    sessions.length === PAGE_SIZE ? (useCursor ? sessions[sessions.length - 1].id : (cursor ?? 0) + PAGE_SIZE) : null;

  return NextResponse.json({ sessions, nextCursor });
}
