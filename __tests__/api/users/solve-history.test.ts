import { POST } from "@/app/api/users/solve-history/route";
import { createTestUser, createTestSession, createTestSolve, authHeaders, cleanupTestUser } from "../../helpers";

const USERNAME = "test-solve-history";

describe("POST /api/users/solve-history", () => {
  let token: string;
  let sessionId: number;

  beforeAll(async () => {
    const { user, token: t } = await createTestUser(USERNAME);
    token = t;
    const session = await createTestSession(user.id);
    sessionId = session.id;
    await createTestSolve(sessionId, { solve_time: 20000, solve_date: new Date("2026-06-01") });
    await createTestSolve(sessionId, { solve_time: 15000, solve_date: new Date("2026-06-03") });
    await createTestSolve(sessionId, { solve_time: 25000, solve_date: new Date("2026-06-02") });
  });

  afterAll(async () => {
    await cleanupTestUser(USERNAME);
  });

  const makeReq = (body: object) =>
    new Request("http://localhost/api/users/solve-history", {
      method: "POST",
      headers: { ...authHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  it("returns solves ordered by date desc by default", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "DATE" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.solves).toHaveLength(3);
    expect(data.solves[0].solve_time).toBe(15000); // Jun 3 most recent
    expect(data.solves[2].solve_time).toBe(20000); // Jun 1 oldest
  });

  it("returns solves ordered by solve_time asc", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "SOLVE TIME" }));
    const data = await res.json();

    expect(data.solves[0].solve_time).toBe(15000);
    expect(data.solves[1].solve_time).toBe(20000);
    expect(data.solves[2].solve_time).toBe(25000);
  });

  it("filters by session_id when provided", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "DATE", session_id: sessionId }));
    const data = await res.json();

    expect(data.solves).toHaveLength(3);
    data.solves.forEach((s: { session_id: number }) => {
      expect(s.session_id).toBe(sessionId);
    });
  });

  it("returns 401 without auth", async () => {
    const res = await POST(
      new Request("http://localhost/api/users/solve-history", {
        method: "POST",
        body: JSON.stringify({ cursor: null, filter: "DATE" }),
      }),
    );
    expect(res.status).toBe(401);
  });
});
