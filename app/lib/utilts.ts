export function formatSolveTime(ms: number | null): string {
  if (ms === null) return "—";
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) return totalSeconds.toFixed(2) + "s";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(2).padStart(5, "0");
  return `${minutes}:${seconds}`;
}

export function formatDate(date: string | null): string {
  if (!date) return "";
  const d = new Date(date);
  const month = d.toLocaleDateString("en-US", { month: "short" });
  const day = d.getDate();
  const year = d.getFullYear().toString().slice(2);
  return `${month} ${day}, '${year}`;
}
