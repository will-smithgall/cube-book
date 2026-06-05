import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret-dev-string";

export function signToken(id: number, username: string): string {
  const payload = { id, username };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "90d" });

  return token;
}

export function verifyToken(token: string): { id: number; username: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: number; username: string };
  } catch (error) {
    console.log("ERROR >> Failed to verify JWT token", { error });
    return null;
  }
}

export function extractIdFromRequest(request: Request): number | null {
  const header = request.headers.get("Authorization");
  const token = header?.replace("Bearer ", "");

  if (!token) return null;
  return verifyToken(token)?.id ?? null;
}

export class AuthError extends Error {
  constructor(message = "No auth token") {
    super(message);
    this.name = "AuthError";
  }
}
