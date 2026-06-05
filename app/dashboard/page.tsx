"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchUser } from "@/app/lib/users";
import { User } from "@/app/lib/types";

import ProfileView from "@/components/dashboard/ProfileView";
import SolveHistory from "@/components/dashboard/SolveHistory";

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const getUser = async () => {
    const token = localStorage.getItem("cubebook-auth") || "";

    if (!token) {
      router.push("/");
    }

    setLoading(true);

    try {
      const user = await fetchUser(token);
      setUser(user);
    } catch (error) {
      console.log("Failed to fetch user data: ", { error });
      router.push("/");
      //do something else?
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  if (!user) return null;
  return (
    <div className="min-h-screen px-6 py-8">
      <div className="space-y-6">
        <ProfileView user={user} />
        <SolveHistory user={user} />
      </div>
    </div>
  );
}
