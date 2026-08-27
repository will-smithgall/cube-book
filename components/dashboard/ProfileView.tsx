"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDashboard } from "@/contexts/DashboardContext";
import { formatSolveTime } from "@/app/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, BarChart3, Layers, Clock, LogOut, FileUp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ImportSessionPopover from "@/components/dashboard/ImportSessionPopover";

function Stat({ icon, label, value, highlight = false }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`flex items-center gap-2 py-[13px] pl-4 transition-all duration-1000 ${highlight ? "bg-primary/10" : ""}`}>
      <span className="text-[15px] text-primary/70">{icon}</span>
      <div>
        <div className={`text-[15px] font-medium transition-colors duration-1000 ${highlight ? "text-primary" : "text-foreground"}`}>{value}</div>
        <div className="text-[10px] uppercase tracking-[0.07em] text-foreground/30">{label}</div>
      </div>
    </div>
  );
}

export default function ProfileView() {
  const { user, handleFileUpload, importLoading, setSelectedSolve, setSelectedSession, pbAchievements } = useDashboard();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const router = useRouter();

  if (!user) return null;

  const hasPbHighlight = pbAchievements.some((a) => a.type === "pb");
  const hasAo5Highlight = pbAchievements.some((a) => a.type === "ao5");
  const hasAo12Highlight = pbAchievements.some((a) => a.type === "ao12");

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  const onFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await handleFileUpload(e);
    setImportOpen(false);
  };

  return (
    <>
      <Card className="shrink-0 gap-0 overflow-hidden py-0">
        <CardHeader className="border-b border-primary/50 px-[22px] pb-4 pt-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                <DropdownMenuTrigger asChild className="hover:cursor-pointer">
                  <div className="flex h-10 w-10 lg:h-14 lg:w-14 shrink-0 items-center justify-center border-[0.5px] border-primary/30 bg-primary/15 hover:bg-primary/30">
                    <span className="text-xl font-medium text-primary">{user.username[0].toUpperCase()}</span>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-max ring-1 ring-primary/50">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => setImportOpen(true)} className="text-primary">
                      <FileUp />
                      IMPORT SESSION
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="border-0 ring-1 ring-primary/50 text-primary">
                      <LogOut />
                      LOGOUT
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <div>
                <div className="text-lg font-medium text-foreground">{user.username}</div>
                <div className="text-xs text-foreground/30">
                  joined {new Date(user.date_created).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] uppercase tracking-[0.1em] text-foreground/30">Personal Best</div>
              <div
                className={`text-[24px] lg:text-[34px] font-medium tracking-tight hover:cursor-pointer hover:text-foreground transition-all duration-1000 ${hasPbHighlight ? "text-foreground drop-shadow-[0_0_12px_oklch(0.7_0.2_290)]" : "text-primary"}`}
                onClick={() => {
                  setSelectedSolve(user.pb_solve);
                  setSelectedSession(null);
                }}
              >
                {formatSolveTime(user.pb)}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            <div
              className="hover:cursor-pointer hover:bg-primary/10"
              onClick={() => setSelectedSession(user.ao5_pb_session)}
            >
              <Stat
                icon={<TrendingUp className="h-[15px] w-[15px]" />}
                label="Ao5 PB"
                value={formatSolveTime(user.ao5_pb)}
                highlight={hasAo5Highlight}
              />
            </div>
            <div
              className="hover:cursor-pointer hover:bg-primary/10"
              onClick={() => setSelectedSession(user.ao12_pb_session)}
            >
              <Stat
                icon={<BarChart3 className="h-[15px] w-[15px]" />}
                label="Ao12 PB"
                value={formatSolveTime(user.ao12_pb)}
                highlight={hasAo12Highlight}
              />
            </div>
            <Stat icon={<Layers className="h-[15px] w-[15px]" />} label="Sessions" value={user.session_count.toString()} />
            <Stat icon={<Clock className="h-[15px] w-[15px]" />} label="Solves" value={user.solve_count.toString()} />
          </div>
        </CardContent>
      </Card>

      <ImportSessionPopover
        open={importOpen}
        setOpen={setImportOpen}
        handleFileUpload={onFileUpload}
        loading={importLoading}
      />
    </>
  );
}
