import { GET } from "@/app/api/users/me/route";
import { createTestUser, createTestSession, createTestSolve, authHeaders, cleanupTestUser } from "../../helpers";

const USERNAME = "test-me-user";

describe("GET /api/users/me", () => {
  let token: string;

  beforeAll(async () => {
    const { user, token: t } = await createTestUser(USERNAME);
    token = t;
    const session = await createTestSession(user.id, { total_solves: 3 });
    await createTestSolve(session.id);
    await createTestSolve(session.id);
    await createTestSolve(session.id);
  });

  afterAll(async () => {
    await cleanupTestUser(USERNAME);
  });

  it("returns user data with session and solve counts", async () => {
    const res = await GET(
      new Request("http://localhost/api/users/me", { headers: authHeaders(token) }),
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.user.username).toBe(USERNAME);
    expect(data.user.session_count).toBe(1);
    expect(data.user.solve_count).toBe(3);
    expect(data.user.password_hash).toBeUndefined();
  });

  it("returns 401 without auth", async () => {
    const res = await GET(new Request("http://localhost/api/users/me"));
    expect(res.status).toBe(401);
  });

  it("returns 401 with invalid token", async () => {
    const res = await GET(
      new Request("http://localhost/api/users/me", { headers: { Authorization: "Bearer invalid" } }),
    );
    expect(res.status).toBe(401);
  });
});
