"use client";

import { useState, useEffect } from "react";
import { useTransition } from "@/contexts/TransitionContext";

export default function PageTransition() {
  const { transitioning } = useTransition();
  const [visible, setVisible] = useState(true);

  // Keep the overlay in the DOM during the fade-out, then hide it
  useEffect(() => {
    if (transitioning) {
      setVisible(true);
    } else {
      const timer = setTimeout(() => setVisible(false), 700);
      return () => clearTimeout(timer);
    }
  }, [transitioning]);

  if (!visible && !transitioning) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-700 ease-in-out ${
        transitioning ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-10 w-10">
          <div className="absolute inset-0 animate-spin rounded-sm border-2 border-primary/20 border-t-primary" />
        </div>
        <span className="text-xs tracking-widest text-primary/60 uppercase">Loading</span>
      </div>
    </div>
  );
}
