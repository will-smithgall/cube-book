import { GET } from "@/app/api/users/graph-history/route";
import { NextRequest } from "next/server";
import { createTestUser, createTestSession, createTestSolve, authHeaders, cleanupTestUser } from "../../helpers";

const USERNAME = "test-graph-history";
const OTHER_USERNAME = "test-graph-other";

describe("GET /api/users/graph-history", () => {
  let token: string;
  let sessionId: number;
  let otherSessionId: number;

  beforeAll(async () => {
    const { user, token: t } = await createTestUser(USERNAME);
    token = t;

    const session = await createTestSession(user.id, {
      session_average: 20000,
      best_ao5: 18000,
      total_solves: 3,
      session_start: new Date("2026-06-01"),
    });
    sessionId = session.id;
    await createTestSolve(sessionId, { solve_time: 19000, solve_date: new Date("2026-06-01T10:00:00") });
    await createTestSolve(sessionId, { solve_time: 21000, solve_date: new Date("2026-06-01T10:01:00") });
    await createTestSolve(sessionId, { solve_time: 20000, solve_date: new Date("2026-06-01T10:02:00") });

    // Another user's session for ownership check
    const { user: other } = await createTestUser(OTHER_USERNAME);
    const otherSession = await createTestSession(other.id);
    otherSessionId = otherSession.id;
  });

  afterAll(async () => {
    await cleanupTestUser(USERNAME);
    await cleanupTestUser(OTHER_USERNAME);
  });

  const makeReq = (params: Record<string, string>) =>
    new NextRequest(`http://localhost/api/users/graph-history?${new URLSearchParams(params)}`, {
      headers: authHeaders(token),
    });

  it("returns session graph data", async () => {
    const res = await GET(makeReq({ history: "SESSIONS", filter: "DATE" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.graph_type).toBe("SESSION");
    expect(data.graph_data.length).toBeGreaterThan(0);
    expect(data.graph_data[0]).toHaveProperty("time");
    expect(data.graph_data[0]).toHaveProperty("total_solves");
    expect(data.header_data.total_sessions).toBeGreaterThan(0);
  });

  it("returns solve graph data", async () => {
    const res = await GET(makeReq({ history: "SOLVES", filter: "DATE" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.graph_type).toBe("SOLVE");
    expect(data.graph_data.length).toBeGreaterThan(0);
    expect(data.graph_data[0]).toHaveProperty("time");
    expect(data.graph_data[0]).toHaveProperty("penalty");
    expect(data.header_data.total_solves).toBeGreaterThan(0);
  });

  it("returns solves for a selected session", async () => {
    const res = await GET(makeReq({ history: "SESSIONS", filter: "DATE", selected_session: String(sessionId) }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.graph_type).toBe("SOLVE");
    expect(data.graph_data).toHaveLength(3);
  });

  it("returns 403 when selecting another user's session", async () => {
    const res = await GET(makeReq({ history: "SESSIONS", filter: "DATE", selected_session: String(otherSessionId) }));
    expect(res.status).toBe(403);
  });

  it("returns 401 without auth", async () => {
    const res = await GET(
      new NextRequest("http://localhost/api/users/graph-history?history=SESSIONS&filter=DATE"),
    );
    expect(res.status).toBe(401);
  });

  it("returns 400 without history param", async () => {
    const res = await GET(
      new NextRequest("http://localhost/api/users/graph-history?filter=DATE", {
        headers: authHeaders(token),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("respects filter ordering for sessions", async () => {
    const res = await GET(makeReq({ history: "SESSIONS", filter: "AVERAGE" }));
    const data = await res.json();

    // graph_data is reversed (chronological), so we check it's returned
    expect(res.status).toBe(200);
    expect(data.graph_data.length).toBeGreaterThan(0);
  });

  it("respects filter ordering for solves", async () => {
    const res = await GET(makeReq({ history: "SOLVES", filter: "SOLVE TIME" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    // Ordered by solve_time asc then reversed, so first element is slowest
    expect(data.graph_data[0].time).toBe(21000);
  });
});
