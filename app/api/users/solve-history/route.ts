import { extractIdFromRequest } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(request: Request) {
  const userId = extractIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  const { cursor, session_id } = await request.json();
  const PAGE_SIZE = 100;

  // fetch most recent sessions first
  const solves = await prisma.solve.findMany({
    where: {
      ...(session_id
        ? { session_id }
        : { session: { user_id: userId } }),
    },
    orderBy: {
      solve_date: "desc",
    },
    take: PAGE_SIZE,
    ...(cursor && {
      cursor: {
        id: cursor,
      },
      skip: 1,
    }),
  });

  // find next cursor
  const nextCursor = solves.length === PAGE_SIZE ? solves[solves.length - 1].id : null;

  return NextResponse.json({ solves, nextCursor });
}
