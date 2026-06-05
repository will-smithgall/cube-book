"use client";

import { User } from "@/app/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function formatTime(ms: number | null): string {
  if (ms === null) return "—";
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) return totalSeconds.toFixed(2) + "s";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(2).padStart(5, "0");
  return `${minutes}:${seconds}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-3 w-3 shrink-0 rounded-sm bg-primary/30" /> {/* icon placeholder */}
      <span className="text-base font-medium text-foreground">{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
  );
}

export default function ProfileView({ user }: { user: User }) {
  return (
    <Card className="w-[35%]">
      <CardHeader className="pb-4">
        <div className="flex min-w-0 items-start justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pr-4">
            <h2 className="truncate text-3xl font-medium text-primary">{user.username}</h2>
            <span className="text-[10px] text-muted-foreground/60">
              joined {new Date(user.date_created).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Personal Best</span>
            <span className="text-3xl font-medium text-primary">{formatTime(user.pb)}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-4">
          <Stat label="ao5 PB" value={formatTime(user.ao5_pb)} />
          <Stat label="ao12 PB" value={formatTime(user.ao12_pb)} />
          <Stat label="Sessions" value={user.session_count.toString()} />
          <Stat label="Solves" value={user.solve_count.toString()} />
        </div>
      </CardContent>
    </Card>
  );
}
