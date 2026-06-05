import { POST } from "@/app/api/auth/register/route";
import { prisma } from "@/app/lib/prisma";

describe("POST /api/auth/register", () => {
  afterEach(async () => {
    //clean up any create users
    await prisma.user.deleteMany({
      where: { username: "test-register" },
    });
  });

  it("registers a new user and returns a token", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ username: "test-register", password: "password123" }),
      }),
    );

    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.token).toBeDefined();
  });

  it("rejects duplicate username", async () => {
    // create duplicate test user
    await prisma.user.create({
      data: {
        username: "test-register",
        password_hash: "useless-hash",
      },
    });

    const res = await POST(
      new Request("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ username: "test-register", password: "password123" }),
      }),
    );

    const data = await res.json();
    expect(res.status).toBe(409);
  });

  it("rejects ");
});
