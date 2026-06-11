"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchUser } from "@/app/lib/users";
import { User } from "@/app/lib/types";
import { AuthError } from "@/app/lib/auth";

import ProfileView from "@/components/dashboard/ProfileView";
import HistoryView from "@/components/dashboard/HistoryView";

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refetchProfile, setRefetchProfile] = useState<boolean>(false);
  const router = useRouter();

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
    <div className="flex h-screen flex-col overflow-hidden px-6 py-8">
      <div className="shrink-0 pb-6">
        <ProfileView user={user} />
      </div>
      <div className="min-h-0 flex-1">
        <HistoryView user={user} setRefetchProfile={setRefetchProfile} />
      </div>
    </div>
  );
}
