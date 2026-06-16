"use client";

import { DashboardProvider, useDashboard } from "@/contexts/DashboardContext";
import ProfileView from "@/components/dashboard/ProfileView";
import HistoryView from "@/components/dashboard/HistoryView";
import SolveSessionGraph from "@/components/dashboard/SolveSessionGraph";
import SolveSessionDetail from "@/components/dashboard/SolveSessionDetail";

function DashboardContent() {
  const { user, loading } = useDashboard();

  if (loading || !user) return null;

  return (
    <div className="grid h-screen grid-cols-[35%_1fr] gap-2 px-6 py-8">
      <div className="flex min-h-0 flex-col gap-2">
        <ProfileView />
        <div className="min-h-0 flex-1">
          <HistoryView />
        </div>
      </div>
      <div className="flex min-h-0 flex-col gap-2">
        <SolveSessionGraph />
        <SolveSessionDetail />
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
