import { extractIdFromRequest } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: Request) {
  const userId = extractIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    omit: {
      password_hash: true,
    },
    include: {
      _count: {
        select: { sessions: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const solveCount = await prisma.solve.count({
    where: {
      session: {
        user_id: userId,
      },
    },
  });

  const { _count, ...userData } = user;

  return NextResponse.json({
    user: {
      ...userData,
      session_count: _count.sessions,
      solve_count: solveCount,
    },
  });
}
