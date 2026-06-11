import { extractIdFromRequest } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(request: Request) {
  const userId = extractIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  const { cursor } = await request.json();
  const PAGE_SIZE = 50;

  // fetch most recent sessions first
  const sessions = await prisma.session.findMany({
    where: {
      user_id: userId,
    },
    orderBy: {
      session_start: "desc",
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
  const nextCursor = sessions.length === PAGE_SIZE ? sessions[sessions.length - 1].id : null;

  return NextResponse.json({ sessions, nextCursor });
}
