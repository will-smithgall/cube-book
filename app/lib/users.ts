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

export async function fetchSessionHistory(cursor: number | null, filter: string) {
  const res = await fetch("/api/users/session-history", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cursor, filter }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch session history");
  }

  // contains { sessions, nextCursor }
  return await res.json();
}

export async function fetchSolveHistory(cursor: number | null, filter: string) {
  const res = await fetch("/api/users/solve-history", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cursor, filter }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch solve history");
  }

  // { solves, nextCursor }
  return await res.json();
}

export async function fetchGraphData(historyType: string, selectedSession: number | null, filter: string) {
  const params: Record<string, string> = { history: historyType, filter };
  if (selectedSession) params.selected_session = String(selectedSession);

  const res = await fetch("/api/users/graph-history?" + new URLSearchParams(params).toString(), {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch graph data");
  }

  return await res.json();
}

export async function fetchSessionSolves(sessionId: number, cursor: number | null) {
  const res = await fetch("/api/users/solve-history", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cursor, session_id: sessionId }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch session solves");
  }

  return await res.json();
}
