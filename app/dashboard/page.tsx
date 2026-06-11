"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchUser } from "@/app/lib/users";
import { User, Session, Solve } from "@/app/lib/types";
import { AuthError } from "@/app/lib/auth";

import ProfileView from "@/components/dashboard/ProfileView";
import HistoryView from "@/components/dashboard/HistoryView";
import SolveSessionGraph from "@/components/dashboard/SolveSessionGraph";
import SolveSessionDetail from "@/components/dashboard/SolveSessionDetail";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refetchProfile, setRefetchProfile] = useState<boolean>(false);
  const [historyMode, setHistoryMode] = useState<string>("SESSIONS");
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);

  const getUser = async () => {
    setLoading(true);

    try {
      const user = await fetchUser();
      setUser(user);
    } catch (error) {
      console.log("Failed to fetch user data: ", { error });

      if (error instanceof AuthError) {
        router.push("/");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setRefetchProfile(false);

    getUser();
  }, [refetchProfile]);

  if (!user) return null;
  return (
    <div className="grid h-screen grid-cols-[35%_1fr] gap-2 px-6 py-8">
      <div className="flex min-h-0 flex-col gap-2">
        <ProfileView user={user} />
        <div className="min-h-0 flex-1">
          <HistoryView
            user={user}
            setRefetchProfile={setRefetchProfile}
            historyMode={historyMode}
            setHistoryMode={setHistoryMode}
            selectedSession={selectedSession}
            setSelectedSession={setSelectedSession}
            sessions={sessions}
            setSessions={setSessions}
          />
        </div>
      </div>
      <div className="flex min-h-0 flex-col gap-2">
        <SolveSessionGraph
          historyMode={historyMode}
          selectedSession={selectedSession?.id ?? null}
          onPointSelect={historyMode === "SESSIONS" ? (id) => setSelectedSession(sessions.find((s) => s.id === id) ?? null) : undefined}
        />
        <SolveSessionDetail />
      </div>
    </div>
  );
}
