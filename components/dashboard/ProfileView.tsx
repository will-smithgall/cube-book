"use client";

import { User } from "@/app/lib/types";
import { formatSolveTime } from "@/app/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, BarChart3, Layers, Clock } from "lucide-react";

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 py-[13px] pl-4">
      <span className="text-[15px] text-primary/70">{icon}</span>
      <div>
        <div className="text-[15px] font-medium text-foreground">{value}</div>
        <div className="text-[10px] uppercase tracking-[0.07em] text-foreground/30">{label}</div>
      </div>
    </div>
  );
}

export default function ProfileView({ user }: { user: User }) {
  return (
    <Card className="shrink-0 gap-0 overflow-hidden py-0">
      <CardHeader className="border-b border-primary/50 px-[22px] pb-4 pt-5">
        <div className="flex items-center justify-between">
          {/* Left: avatar + identity */}
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center border-[0.5px] border-primary/30 bg-primary/15">
              <span className="text-xl font-medium text-primary">{user.username[0].toUpperCase()}</span>
            </div>
            <div>
              <div className="text-lg font-medium text-foreground">{user.username}</div>
              <div className="text-xs text-foreground/30">
                joined {new Date(user.date_created).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </div>
            </div>
          </div>

          {/* Right: PB */}
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.1em] text-foreground/30">Personal Best</div>
            <div className="text-[34px] font-medium tracking-tight text-primary">{formatSolveTime(user.pb)}</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="grid grid-cols-4">
          <Stat icon={<TrendingUp className="h-[15px] w-[15px]" />} label="Ao5 PB" value={formatSolveTime(user.ao5_pb)} />
          <Stat icon={<BarChart3 className="h-[15px] w-[15px]" />} label="Ao12 PB" value={formatSolveTime(user.ao12_pb)} />
          <Stat icon={<Layers className="h-[15px] w-[15px]" />} label="Sessions" value={user.session_count.toString()} />
          <Stat icon={<Clock className="h-[15px] w-[15px]" />} label="Solves" value={user.solve_count.toString()} />
        </div>
      </CardContent>
    </Card>
  );
}
