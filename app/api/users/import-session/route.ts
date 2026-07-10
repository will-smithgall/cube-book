import { extractIdFromRequest } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import csv from "csv-parser";
import { Readable } from "stream";
import { fromZonedTime } from "date-fns-tz";
import { Penalty } from "@/app/generated/prisma/enums";
import crypto from "crypto";

interface SolveData {
  solve_time: number;
  scramble: string;
  solve_date: Date;
  penalty: Penalty;
}

export async function POST(request: Request) {
  const userId = extractIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Invalid User" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File;
  const timezone = formData.get("timezone") as string;
  const buffer = Buffer.from(await file.arrayBuffer());
  const solves: SolveData[] = [];

  try {
    await new Promise<void>((resolve, reject) => {
      Readable.from(buffer)
        .pipe(csv({ separator: ";" }))
        .on("data", (s) => {
          const solve: SolveData = extractSolveData(s, timezone);
          solves.push(solve);
        })
        .on("end", () => resolve())
        .on("error", (error) => reject(error));
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to parse session file upload" }, { status: 500 });
  }

  if (solves.length === 0) {
    return NextResponse.json({ error: "No solves found in session file upload" }, { status: 500 });
  }

  // check if this session has already been imported by this user by hashing and comparing hashes
  const hashString = solves.map((s) => `${s.solve_time}:${s.solve_date}:${s.scramble}`).join("|");
  const hash = crypto.createHash("sha256").update(hashString).digest("hex");

  const hashSearch = await prisma.session.findFirst({
    where: {
      session_hash: hash,
      user_id: userId,
    },
  });

  if (hashSearch) {
    return NextResponse.json({ error: "Session has already been imported!" }, { status: 409 });
  }

  // Compute best ao5, best ao12, and session average
  const { best_ao5, best_ao12, session_average } = calculateAverages(solves);
  const sessionStart = solves[0].solve_date;

  const session = await prisma.session.create({
    data: {
      user_id: userId,
      total_solves: solves.length,
      session_start: sessionStart,
      session_end: solves[solves.length - 1].solve_date,
      session_average,
      best_ao5,
      best_ao12,
      session_hash: hash,
      solves: {
        create: solves.map((s) => ({
          solve_time: s.solve_time,
          scramble: s.scramble,
          solve_date: s.solve_date,
          penalty: s.penalty,
        })),
      },
    },
  });

  // update any user personal bests
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  const bestSolve = await prisma.solve.findFirst({
    where: {
      session_id: session.id,
      penalty: {
        not: "DNF",
      },
    },
    orderBy: {
      solve_time: "asc",
    },
  });

  const updateData: Partial<{
    pb: number;
    pb_solve_id: number;
    ao5_pb: number;
    ao5_pb_session_id: number;
    ao12_pb: number;
    ao12_pb_session_id: number;
  }> = {};

  const returnData: Partial<{
    pb: SolveData;
    ao5_pb: number;
    ao12_pb: number;
    session_start: Date;
  }> = {
    session_start: sessionStart,
  };

  if (best_ao5 && (!user?.ao5_pb || best_ao5 < user?.ao5_pb)) {
    updateData.ao5_pb = best_ao5;
    updateData.ao5_pb_session_id = session.id;

    returnData.ao5_pb = best_ao5;
  }

  if (best_ao12 && (!user?.ao12_pb || best_ao12 < user?.ao12_pb)) {
    updateData.ao12_pb = best_ao12;
    updateData.ao12_pb_session_id = session.id;

    returnData.ao12_pb = best_ao12;
  }

  if (bestSolve && (!user?.pb || bestSolve.solve_time < user.pb)) {
    updateData.pb = bestSolve.solve_time;
    updateData.pb_solve_id = bestSolve.id;

    returnData.pb = bestSolve;
  }

  if (Object.keys(updateData).length > 0) {
    await prisma.user.update({
      where: {
        id: userId,
      },
      data: updateData,
    });
  }

  // return any pbs to show on something on frontend in future
  return NextResponse.json(returnData);
}

const extractSolveData = (s: Record<string, string>, timezone: string) => {
  let time = parseFloat(s["Time"]) * 1000;
  const prePenalty = parseFloat(s["P.1"]) * 1000;

  let penalty: Penalty = "NONE";

  if (time === prePenalty) {
    penalty = "NONE";
  } else if (time > prePenalty) {
    penalty = "PLUS_TWO";
  } else {
    penalty = "DNF";
    time = prePenalty;
  }

  return {
    solve_time: time,
    scramble: s["Scramble"],
    solve_date: fromZonedTime(s["Date"], timezone),
    penalty,
  };
};

/**
 * Computes ao5, ao12, session average
 * ao5/ao12 calculate by dropping best and worst time from the set of 5/12
 *  compute average from remaining solves
 *  DNF treated as WORST solve
 *  +2 treated as normal time +2 seconds
 *  2+ DNF treated as NULL average
 *
 * To compute the MIN average, take a sliding window approach
 *  utilize two windows: one for ao5, one for ao12
 *  session average can be computed after the fact
 */
const calculateAverages = (solves: SolveData[]) => {
  let best_ao5: number | null = Number.MAX_SAFE_INTEGER;
  let best_ao12: number | null = Number.MAX_SAFE_INTEGER;
  let session_average = Math.round(solves.reduce((sum, t) => sum + t.solve_time, 0) / solves.length);

  if (solves.length < 5) {
    best_ao5 = null;
    best_ao12 = null;

    return { best_ao5, best_ao12, session_average };
  }

  // set up sliding window for ao5
  let right = 5;

  for (let left = 0; left <= solves.length - 5; left++) {
    const ao5 = wcaAverage(solves.slice(left, right));

    if (ao5 && ao5 < best_ao5) {
      best_ao5 = ao5;
    }

    right += 1;
  }

  // set up sliding window for ao12
  right = 12;

  for (let left = 0; left <= solves.length - 12; left++) {
    const ao12 = wcaAverage(solves.slice(left, right));

    if (ao12 && ao12 < best_ao12) {
      best_ao12 = ao12;
    }

    right += 1;
  }

  if (solves.length < 12) {
    best_ao12 = null;
  }

  return { best_ao5, best_ao12, session_average };
};

/**
 * Drop lowest/highest, compute average
 * WCA standard is drop down top 5% solves rounded up
 *  ceil(0.05 * 5) = 1
 *  ceil(0.05 * 12) = 1
 */
const wcaAverage = (solves: SolveData[]): number | null => {
  const dnfs = solves.filter((s) => s.penalty === "DNF");

  if (dnfs.length > 1) {
    return null;
  }

  const sortedSolves = [...solves].sort((a, b) => a.solve_time - b.solve_time);
  let trimmed;

  if (dnfs.length > 0) {
    // dnf counts as WORST solve, drop only lowest (best solve)
    trimmed = sortedSolves.filter((s) => s.penalty !== "DNF").slice(1);
  } else {
    trimmed = sortedSolves.slice(1, -1);
  }

  return Math.round(trimmed.reduce((sum, t) => sum + t.solve_time, 0) / trimmed.length);
};

export { extractSolveData, calculateAverages, wcaAverage };
