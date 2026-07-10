export interface User {
  id: number;
  username: string;
  pb: number | null;
  pb_solve_id: number | null;
  pb_solve: Solve | null;
  ao5_pb: number | null;
  ao5_pb_session_id: number | null;
  ao5_pb_session: Session | null;
  ao12_pb: number | null;
  ao12_pb_session_id: number | null;
  ao12_pb_session: Session | null;
  date_created: string;
  session_count: number;
  solve_count: number;
}

export interface Session {
  id: number;
  user_id: number;
  total_solves: number;
  session_start: string;
  session_end: string | null;
  session_average: number | null;
  best_ao5: number | null;
  best_ao12: number | null;
  date_created: string;
  session_hash: string | null;
}

export interface Solve {
  id: number;
  session_id: number;
  solve_time: number;
  scramble: string;
  penalty: string;
  solve_date: string;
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
