import { POST } from "@/app/api/users/session-history/route";
import { createTestUser, createTestSession, authHeaders, cleanupTestUser } from "../../helpers";

const USERNAME = "test-session-history";

describe("POST /api/users/session-history", () => {
  let token: string;

  beforeAll(async () => {
    const { user, token: t } = await createTestUser(USERNAME);
    token = t;
    await createTestSession(user.id, { session_average: 20000, best_ao5: 18000, best_ao12: 19000, total_solves: 10, session_start: new Date("2026-06-01") });
    await createTestSession(user.id, { session_average: 15000, best_ao5: 14000, best_ao12: 15000, total_solves: 20, session_start: new Date("2026-06-05") });
    await createTestSession(user.id, { session_average: 25000, best_ao5: 22000, best_ao12: 23000, total_solves: 5, session_start: new Date("2026-06-03") });
  });

  afterAll(async () => {
    await cleanupTestUser(USERNAME);
  });

  const makeReq = (body: object) =>
    new Request("http://localhost/api/users/session-history", {
      method: "POST",
      headers: { ...authHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  it("returns sessions ordered by date desc by default", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "DATE" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.sessions).toHaveLength(3);
    // Most recent first
    expect(data.sessions[0].session_average).toBe(15000);
    expect(data.sessions[2].session_average).toBe(20000);
  });

  it("returns sessions ordered by ao5 asc", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "AO5" }));
    const data = await res.json();

    expect(data.sessions[0].best_ao5).toBe(14000);
    expect(data.sessions[1].best_ao5).toBe(18000);
    expect(data.sessions[2].best_ao5).toBe(22000);
  });

  it("returns sessions ordered by ao12 asc", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "AO12" }));
    const data = await res.json();

    expect(data.sessions[0].best_ao12).toBe(15000);
    expect(data.sessions[1].best_ao12).toBe(19000);
    expect(data.sessions[2].best_ao12).toBe(23000);
  });

  it("returns sessions ordered by average asc", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "AVERAGE" }));
    const data = await res.json();

    expect(data.sessions[0].session_average).toBe(15000);
    expect(data.sessions[1].session_average).toBe(20000);
    expect(data.sessions[2].session_average).toBe(25000);
  });

  it("returns sessions ordered by total_solves desc", async () => {
    const res = await POST(makeReq({ cursor: null, filter: "TOTAL SOLVES" }));
    const data = await res.json();

    expect(data.sessions[0].total_solves).toBe(20);
    expect(data.sessions[1].total_solves).toBe(10);
    expect(data.sessions[2].total_solves).toBe(5);
  });

  it("returns 401 without auth", async () => {
    const res = await POST(
      new Request("http://localhost/api/users/session-history", {
        method: "POST",
        body: JSON.stringify({ cursor: null, filter: "DATE" }),
      }),
    );
    expect(res.status).toBe(401);
  });
});
