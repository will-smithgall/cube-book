"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTransition } from "@/contexts/TransitionContext";
import AuthForm from "@/components/auth/AuthForm";

export default function Home() {
  const router = useRouter();
  const { startTransition, endTransition } = useTransition();
  const [showForm, setShowForm] = useState<boolean>(false);

  const checkToken = async (token: string) => {
    const res = await fetch("/api/auth/verify", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      startTransition();
      router.push("/dashboard");
    } else {
      endTransition();
      setShowForm(true);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("cubebook-auth") || "";

    if (!token) {
      endTransition();
      setShowForm(true);
      return;
    }

    checkToken(token);
  }, []);

  return (
    showForm && (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
        <div
          className="pointer-events-none absolute h-[700px] w-[700px] rounded-full"
          style={{
            background: "radial-gradient(circle, oklch(0.7 0.2 290 / 0.06) 0%, transparent 70%)",
          }}
        />
        <div className="animate-in fade-in zoom-in-[0.96] duration-500 ease-out">
          <AuthForm />
        </div>
      </div>
    )
  );
}
