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
  const [loading, setLoading] = useState(true);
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
    getUser();
  }, []);

  if (!user) return null;
  return (
    <div className="flex min-h-screen flex-col px-6 py-8">
      <div className="flex flex-1 flex-col space-y-6">
        <ProfileView user={user} />
        <HistoryView user={user} />
      </div>
    </div>
  );
}
