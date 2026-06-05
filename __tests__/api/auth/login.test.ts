import { POST } from "@/app/api/auth/login/route";
import { prisma } from "@/app/lib/prisma";
import bcrypt from "bcryptjs";

describe("POST /api/auth/login", () => {
  beforeAll(async () => {
    const passHash = await bcrypt.hash("password", 10);
    await prisma.user.create({
      data: {
        username: "test-login",
        password_hash: passHash,
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { username: "test-login" },
    });
  });

  it("logs in valid username/password combo", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: "test-login", password: "password" }),
      }),
    );

    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.token).toBeDefined();
  });

  it("rejects invalid password", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: "test-login", password: "Password123" }),
      }),
    );

    const data = await res.json();
    expect(res.status).toBe(401);
  });

  it("rejects invalid username", async () => {
    const res = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: "test-invalid", password: "password" }),
      }),
    );

    const data = await res.json();
    expect(res.status).toBe(401);
  });
});
