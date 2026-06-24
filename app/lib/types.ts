export interface User {
  id: number;
  username: string;
  pb: number | null;
  ao5_pb: number | null;
  ao12_pb: number | null;
  date_created: string;
  session_count: number;
  solve_count: number;
}

export interface Session {
  id: number;
  best_ao12: number | null;
  best_ao5: number | null;
  date_created: string;
  session_average: number | null;
  session_end: string | null;
  session_start: string;
  total_solves: number;
  user_id: number;
}

export interface Solve {
  id: number;
  penalty: string | null;
  scramble: string;
  session_id: number;
  solve_date: string;
  solve_time: number;
}

export interface GraphPoint {
  id: number;
  time: number | null;
  total_solves?: number;
  best_ao5?: number | null;
  best_ao12?: number | null;
  scramble?: string;
  penalty?: string | null;
  session_id?: number;
  solve_date?: string;
}

export interface GraphHeaderData {
  total_sessions: number;
  total_solves: number;
  start: string | null;
  end: string | null;
}
