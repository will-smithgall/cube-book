"use client";

import * as Plot from "@observablehq/plot";
import { useEffect, useRef } from "react";

interface PlotFigureProps {
  options: Plot.PlotOptions;
  onPointClick?: (index: number) => void;
  marginLeft?: number;
  marginRight?: number;
  pointCount?: number;
  animateLine?: boolean;
}

export default function PlotFigure({ options, onPointClick, marginLeft = 40, marginRight = 6, pointCount, animateLine = true }: PlotFigureProps) {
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

    // Animate line draw using stroke-dasharray trick
    if (animateLine) {
      const paths = plot.querySelectorAll("path[stroke]:not([fill])");
      paths.forEach((path) => {
        const el = path as SVGPathElement;
        // Only animate actual line paths (not grid rules, etc.)
        if (el.getAttribute("stroke") === "none" || el.getAttribute("fill") !== "none") return;
        const length = el.getTotalLength();
        if (length < 10) return; // skip tiny paths like dots
        el.style.strokeDasharray = `${length}`;
        el.style.strokeDashoffset = `${length}`;
        el.style.transition = "stroke-dashoffset 1s ease-out";
        // Trigger reflow then animate
        el.getBoundingClientRect();
        el.style.strokeDashoffset = "0";
      });

      // Fade in the area fill
      const areas = plot.querySelectorAll("path[fill='url(#areaGradient)']");
      areas.forEach((area) => {
        const el = area as SVGPathElement;
        el.style.opacity = "0";
        el.style.transition = "opacity 0.8s ease-out 0.4s";
        el.getBoundingClientRect();
        el.style.opacity = "1";
      });

      // Fade in dots
      const circles = plot.querySelectorAll("circle");
      circles.forEach((circle) => {
        circle.style.opacity = "0";
        circle.style.transition = "opacity 0.4s ease-out 0.8s";
        circle.getBoundingClientRect();
        circle.style.opacity = "1";
      });
    }

    containerRef.current.replaceChildren(plot);
    return () => plot.remove();
  }, [options, onPointClick, marginLeft, marginRight, pointCount, animateLine]);

  return <div ref={containerRef} className="h-full w-full" />;
}
