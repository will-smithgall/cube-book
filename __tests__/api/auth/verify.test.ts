import { GET } from "@/app/api/auth/verify/route";
import { signToken } from "@/app/lib/auth";

describe("GET /api/auth/verify", () => {
  it("returns user data for a valid token", async () => {
    const token = signToken(1, "testuser");

    const res = await GET(
      new Request("http://localhost/api/auth/verify", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );

    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.id).toBe(1);
    expect(data.username).toBe("testuser");
  });

  it("returns 401 for an invalid token", async () => {
    const res = await GET(
      new Request("http://localhost/api/auth/verify", {
        headers: { Authorization: "Bearer garbage-token" },
      }),
    );

    expect(res.status).toBe(401);
  });

  it("returns 401 when no token provided", async () => {
    const res = await GET(
      new Request("http://localhost/api/auth/verify"),
    );

    expect(res.status).toBe(401);
  });
});
