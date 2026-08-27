"use client";

import { DashboardProvider, useDashboard } from "@/contexts/DashboardContext";
import ProfileView from "@/components/dashboard/ProfileView";
import HistoryView from "@/components/dashboard/HistoryView";
import SolveSessionGraph from "@/components/dashboard/SolveSessionGraph";
import SolveSessionDetail from "@/components/dashboard/SolveSessionDetail";
import PbCelebration from "@/components/dashboard/PbCelebration";

function AnimatedPanel({
  children,
  delay,
  className = "",
}: {
  children: React.ReactNode;
  delay: number;
  className?: string;
}) {
  return (
    <div
      className={`animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-500 ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function DashboardContent() {
  const { user, loading } = useDashboard();

  if (loading || !user) return null;

  return (
    <div className="flex flex-col gap-2 px-4 py-6 lg:grid lg:h-screen lg:grid-cols-[35%_1fr] lg:gap-2 lg:px-6 lg:py-8">
      <PbCelebration />
      <div className="flex min-h-0 flex-col gap-2">
        <AnimatedPanel delay={0}>
          <ProfileView />
        </AnimatedPanel>
        <AnimatedPanel delay={100} className="min-h-0 flex-1">
          <HistoryView />
        </AnimatedPanel>
      </div>
      <div className="flex min-h-0 flex-col gap-2">
        <AnimatedPanel delay={200} className="flex min-h-0 flex-1 flex-col">
          <SolveSessionGraph />
        </AnimatedPanel>
        <AnimatedPanel delay={300} className="flex min-h-0 flex-1 flex-col">
          <SolveSessionDetail />
        </AnimatedPanel>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}
