import { extractIdFromRequest } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const ORDER_BY: Record<string, Record<string, "asc" | "desc">> = {
  "SOLVE TIME": { solve_time: "asc" },
  DATE: { solve_date: "desc" },
};

export async function POST(request: Request) {
  const userId = extractIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  const { cursor, session_id, filter } = await request.json();
  const PAGE_SIZE = 100;
  const useCursor = filter === "DATE" || !filter;
  const orderBy = ORDER_BY[filter] ?? ORDER_BY.DATE;

  const solves = await prisma.solve.findMany({
    where: {
      ...(session_id ? { session_id } : { session: { user_id: userId } }),
    },
    orderBy: orderBy,
    take: PAGE_SIZE,
    ...(useCursor && cursor ? { cursor: { id: cursor }, skip: 1 } : !useCursor && cursor ? { skip: cursor } : {}),
  });

  const nextCursor =
    solves.length === PAGE_SIZE ? (useCursor ? solves[solves.length - 1].id : (cursor ?? 0) + PAGE_SIZE) : null;

  return NextResponse.json({ solves, nextCursor });
}
