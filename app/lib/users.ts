import { getAuthHeaders } from "@/app/lib/headers";

export async function fetchUser() {
  const res = await fetch("/api/users/me", {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch user");
  }

  const data = await res.json();
  return data.user;
}

export async function fetchSessionHistory(cursor: number | null) {
  const res = await fetch("/api/users/session-history", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cursor }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch session history");
  }

  // contains { sessions, nextCursor }
  return await res.json();
}

export async function fetchSolveHistory(cursor: number | null) {
  const res = await fetch("/api/users/solve-history", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cursor }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch solve history");
  }

  // { solves, nextCursor }
  return await res.json();
}
