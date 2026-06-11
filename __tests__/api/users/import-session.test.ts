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
