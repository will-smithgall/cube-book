"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";

export default function Home() {
  const router = useRouter();
  const [showForm, setShowForm] = useState<boolean>(false);

  const checkToken = async (token: string) => {
    const res = await fetch("/api/auth/verify", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      router.push("/dashboard");
    } else {
      setShowForm(true);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("cubebook-auth") || "";

    if (!token) {
      setShowForm(true);
      return;
    }

    checkToken(token);
  }, []);

  return (
    showForm && (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <div
          className="pointer-events-none absolute h-[700px] w-[700px] rounded-full"
          style={{
            background: "radial-gradient(circle, oklch(0.7 0.2 290 / 0.06) 0%, transparent 70%)",
          }}
        />
        <AuthForm />
      </div>
    )
  );
}
