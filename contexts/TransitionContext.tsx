"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface TransitionContextType {
  transitioning: boolean;
  startTransition: () => void;
  endTransition: () => void;
}

const TransitionContext = createContext<TransitionContextType | null>(null);

export function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition must be used within TransitionProvider");
  return ctx;
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  // Start as true — the overlay is visible on initial page load
  const [transitioning, setTransitioning] = useState(true);

  const startTransition = useCallback(() => setTransitioning(true), []);
  const endTransition = useCallback(() => setTransitioning(false), []);

  return (
    <TransitionContext.Provider value={{ transitioning, startTransition, endTransition }}>
      {children}
    </TransitionContext.Provider>
  );
}
