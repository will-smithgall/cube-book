import { NextResponse } from "next/server";
import { verifyToken } from "@/app/lib/auth";

export async function GET(request: Request) {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const validToken = verifyToken(token);

  if (!validToken) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  return NextResponse.json(validToken);
}
