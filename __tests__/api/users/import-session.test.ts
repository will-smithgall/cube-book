import { extractSolveData, calculateAverages, wcaAverage } from "@/app/api/users/import-session/route";

const makeSolve = (time: number, penalty = "NONE") => ({
  solve_time: time,
  scramble: "R U R' U'",
  solve_date: new Date(),
  penalty: penalty as any,
});

describe("wcaAverage", () => {
  it("drops best and worst from 5 solves", () => {
    const solves = [10000, 12000, 11000, 13000, 9000].map((t) => makeSolve(t));
    // drop 9000 (best) and 13000 (worst), avg of 10000+11000+12000 = 11000
    expect(wcaAverage(solves)).toBe(11000);
  });

  it("returns null if 2+ DNFs", () => {
    const solves = [
      makeSolve(10000),
      makeSolve(12000, "DNF"),
      makeSolve(11000),
      makeSolve(13000, "DNF"),
      makeSolve(9000),
    ];
    expect(wcaAverage(solves)).toBeNull();
  });

  it("treats single DNF as worst, drops best only", () => {
    const solves = [
      makeSolve(10000),
      makeSolve(12000),
      makeSolve(11000, "DNF"),
      makeSolve(13000),
      makeSolve(9000),
    ];
    // DNF removed, remaining sorted: [9000, 10000, 12000, 13000], drop best (9000) = avg of 10000+12000+13000 = 11667
    expect(wcaAverage(solves)).toBe(11667);
  });
});

describe("calculateAverages", () => {
  it("returns null ao5 and ao12 for fewer than 5 solves", () => {
    const solves = [makeSolve(10000), makeSolve(12000), makeSolve(11000)];
    const result = calculateAverages(solves);
    expect(result.best_ao5).toBeNull();
    expect(result.best_ao12).toBeNull();
    expect(result.session_average).toBe(11000);
  });

  it("returns null ao12 for fewer than 12 solves", () => {
    const solves = [10000, 12000, 11000, 13000, 9000, 14000, 8000].map((t) => makeSolve(t));
    const result = calculateAverages(solves);
    expect(result.best_ao5).not.toBeNull();
    expect(result.best_ao12).toBeNull();
  });

  it("computes best ao5 from sliding window", () => {
    // 5 solves, only one window
    const solves = [10000, 12000, 11000, 13000, 9000].map((t) => makeSolve(t));
    const result = calculateAverages(solves);
    expect(result.best_ao5).toBe(11000);
  });

  it("computes session average", () => {
    const solves = [10000, 20000, 30000].map((t) => makeSolve(t));
    const result = calculateAverages(solves);
    expect(result.session_average).toBe(20000);
  });
});

describe("extractSolveData", () => {
  it("parses a normal solve", () => {
    const row = { Time: "21.34", "P.1": "21.34", Scramble: "R U R' U'", Date: "2026-06-05 15:01:06" };
    const result = extractSolveData(row, "America/New_York");
    expect(result.solve_time).toBe(21340);
    expect(result.penalty).toBe("NONE");
    expect(result.scramble).toBe("R U R' U'");
  });

  it("detects +2 penalty", () => {
    const row = { Time: "23.34", "P.1": "21.34", Scramble: "R U R' U'", Date: "2026-06-05 15:01:06" };
    const result = extractSolveData(row, "America/New_York");
    expect(result.solve_time).toBe(23340);
    expect(result.penalty).toBe("PLUS_TWO");
  });

  it("detects DNF and uses pre-penalty time", () => {
    const row = { Time: "19.66", "P.1": "21.10", Scramble: "R U R' U'", Date: "2026-06-05 15:01:06" };
    const result = extractSolveData(row, "America/New_York");
    expect(result.solve_time).toBe(21100);
    expect(result.penalty).toBe("DNF");
  });
});

describe("POST /api/users/import-session - duplicate detection", () => {
  let token: string;
  let userId: number;

  const csvContent = `No.;Time;Comment;Scramble;Date;P.1
1;20.57;;R U R' U' F' D2 L B2 R2 U2 F2 L2 D;2026-06-09 10:28:48;20.57
2;18.23;;R2 B2 U F2 U2 R2 U' L2 D U' R;2026-06-09 10:30:19;18.23
3;22.33;;F2 D2 L U' R L B' R' D2 R F2;2026-06-09 10:30:55;22.33
4;17.78;;L' D F' D L2 U2 L2 U B2 R2 U;2026-06-09 10:31:48;17.78
5;18.64;;R' F D2 U' B2 L2 U' F2 R2 U';2026-06-09 10:32:26;18.64`;

  beforeAll(async () => {
    const { createTestUser } = await import("../../helpers");
    const result = await createTestUser("test-duplicate-import");
    token = result.token;
    userId = result.user.id;
  });

  afterAll(async () => {
    const { cleanupTestUser } = await import("../../helpers");
    await cleanupTestUser("test-duplicate-import");
  });

  const makeRequest = () => {
    const formData = new FormData();
    formData.append("file", new File([csvContent], "session.csv", { type: "text/csv" }));
    formData.append("timezone", "America/New_York");

    return new Request("http://localhost/api/users/import-session", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  };

  it("accepts the first upload", async () => {
    const { POST } = await import("@/app/api/users/import-session/route");
    const res = await POST(makeRequest());
    expect(res.status).toBe(200);
  });

  it("rejects a duplicate upload", async () => {
    const { POST } = await import("@/app/api/users/import-session/route");
    const res = await POST(makeRequest());
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.error).toContain("already been imported");
  });
});
