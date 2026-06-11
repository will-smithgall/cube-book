"use client";

import * as Plot from "@observablehq/plot";
import { useEffect, useRef } from "react";

interface PlotFigureProps {
  options: Plot.PlotOptions;
  onPointClick?: (index: number) => void;
  marginLeft?: number;
  marginRight?: number;
  pointCount?: number;
}

export default function PlotFigure({ options, onPointClick, marginLeft = 40, marginRight = 6, pointCount }: PlotFigureProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const { clientWidth: width, clientHeight: height } = containerRef.current;
    const plot = Plot.plot({ ...options, width, height: height || 300 });

    if (onPointClick && pointCount) {
      plot.addEventListener("click", (event) => {
        const rect = plot.getBoundingClientRect();
        const mouseX = (event as MouseEvent).clientX - rect.left;
        const plotWidth = rect.width - marginLeft - marginRight;
        const xInPlot = mouseX - marginLeft;
        const spacing = plotWidth / Math.max(pointCount - 1, 1);
        const nearest = Math.round(xInPlot / spacing);
        const clamped = Math.max(0, Math.min(pointCount - 1, nearest));
        onPointClick(clamped);
      });
    }

    containerRef.current.replaceChildren(plot);
    return () => plot.remove();
  }, [options, onPointClick, marginLeft, marginRight, pointCount]);

  return <div ref={containerRef} className="h-full w-full" />;
}
