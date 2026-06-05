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
