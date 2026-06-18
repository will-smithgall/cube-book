import { prisma } from "@/app/lib/prisma";
import { signToken } from "@/app/lib/auth";
import bcrypt from "bcryptjs";

export async function createTestUser(username = "test-api-user") {
  const hash = await bcrypt.hash("password", 10);
  const user = await prisma.user.create({
    data: { username, password_hash: hash },
  });
  const token = signToken(user.id, user.username);
  return { user, token };
}

export async function createTestSession(userId: number, overrides: Partial<{
  session_average: number | null;
  best_ao5: number | null;
  best_ao12: number | null;
  total_solves: number;
  session_start: Date;
}> = {}) {
  return prisma.session.create({
    data: {
      user_id: userId,
      total_solves: overrides.total_solves ?? 5,
      session_average: overrides.session_average ?? 20000,
      best_ao5: overrides.best_ao5 ?? 19000,
      best_ao12: overrides.best_ao12 ?? null,
      session_start: overrides.session_start ?? new Date(),
    },
  });
}

export async function createTestSolve(sessionId: number, overrides: Partial<{
  solve_time: number;
  scramble: string;
  penalty: "NONE" | "PLUS_TWO" | "DNF";
  solve_date: Date;
}> = {}) {
  return prisma.solve.create({
    data: {
      session_id: sessionId,
      solve_time: overrides.solve_time ?? 20000,
      scramble: overrides.scramble ?? "R U R' U'",
      penalty: overrides.penalty ?? "NONE",
      solve_date: overrides.solve_date ?? new Date(),
    },
  });
}

export function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function cleanupTestUser(username: string) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return;
  const sessions = await prisma.session.findMany({ where: { user_id: user.id } });
  for (const s of sessions) {
    await prisma.solve.deleteMany({ where: { session_id: s.id } });
  }
  await prisma.session.deleteMany({ where: { user_id: user.id } });
  await prisma.user.delete({ where: { id: user.id } });
}
