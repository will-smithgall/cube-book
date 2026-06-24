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
      pb_solve: true,
      ao5_pb_session: true,
      ao12_pb_session: true,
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

  const { _count, pb_solve, ao5_pb_session, ao12_pb_session, ...userData } = user;

  return NextResponse.json({
    user: {
      ...userData,
      pb_solve: pb_solve ?? null,
      ao5_pb_session: ao5_pb_session ?? null,
      ao12_pb_session: ao12_pb_session ?? null,
      session_count: _count.sessions,
      solve_count: solveCount,
    },
  });
}
