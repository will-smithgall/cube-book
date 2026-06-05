import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import bcrypt from "bcryptjs";
import { signToken } from "@/app/lib/auth";

export async function POST(request: Request) {
  const { username, password } = await request.json();

  if (!username || !password) {
    return NextResponse.json({ error: "Username and Password required!" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({
    where: { username: username },
  });

  if (existing) {
    return NextResponse.json({ error: "Username already exists!" }, { status: 409 });
  }

  // Hash password and create new user
  const SALT_ROUNDS = 10;
  const passHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      username: username,
      password_hash: passHash,
    },
  });

  const token = signToken(user.id, user.username);
  return NextResponse.json({ id: user.id, username: user.username, token });
}
