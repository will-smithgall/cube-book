"use client";

import * as Plot from "@observablehq/plot";
import PlotFigure from "./PlotFigure";
import { GraphPoint } from "@/app/lib/types";
import { formatSolveTime, formatTickLabel } from "@/app/lib/utils";

const primary = "oklch(0.7 0.2 290)";
const muted = "oklch(0.65 0.03 290)";
const gridColor = "oklch(0.7 0.2 290 / 0.08)";

const MARGIN_LEFT = 40;
const MARGIN_RIGHT = 6;
const MARGIN_TOP = 10;
const MARGIN_BOTTOM = 10;

export default function SolveTimeLineChart({
  data,
  graphType,
  onPointSelect,
  selectedId,
}: {
  data: GraphPoint[];
  graphType: string | null;
  onPointSelect?: (id: number) => void;
  selectedId?: number | null;
}) {
  const points = data.filter((d) => d.time != null).map((d, i) => ({ ...d, index: i, time: d.time! }));

  if (!points.length) return null;

  const times = points.map((d) => d.time);
  const min = Math.min(...times);
  const max = Math.max(...times);
  const padding = (max - min) * 0.1 || 500;
  const domain: [number, number] = [min - padding, max + padding];
  const step = (domain[1] - domain[0]) / 3;
  const gridTicks = Array.from({ length: 4 }, (_, i) => domain[0] + i * step);

  const getTipTitle = (p: GraphPoint) => {
    if (graphType === "SESSION") {
      const time = formatSolveTime(p.time);
      const u = (ms: number | null | undefined) => ((ms ?? 0) >= 60000 ? "m" : "s");
      const ao5 = p.best_ao5 ? formatSolveTime(p.best_ao5) + u(p.best_ao5) : "—";
      const ao12 = p.best_ao12 ? formatSolveTime(p.best_ao12) + u(p.best_ao12) : "—";
      return `${time}${u(p.time)} (${p.total_solves} solves)\nao5 ${ao5}  ·  ao12 ${ao12}`;
    }
    const su = (p.time ?? 0) >= 60000 ? "m" : "s";
    if (p.penalty && p.penalty !== "NONE") {
      return `${formatSolveTime(p.time)}${su}  ${p.penalty === "DNF" ? "DNF" : "+2"}`;
    }
    return `${formatSolveTime(p.time)}${su}`;
  };

  return (
    <PlotFigure
      options={{
        y: {
          label: null,
          domain,
          tickFormat: (d) => formatTickLabel(d),
          ticks: 4,
          tickSize: 0,
        },
        x: { label: null, axis: null },
        marks: [
          () => {
            const ns = "http://www.w3.org/2000/svg";
            const defs = document.createElementNS(ns, "defs");
            defs.innerHTML = `
              <linearGradient id="areaGradient" gradientTransform="rotate(90)">
                <stop offset="0%" stop-color="${primary}" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="${primary}" stop-opacity="0"/>
              </linearGradient>
            `;
            return defs;
          },
          Plot.ruleY(gridTicks, { stroke: gridColor }),
          Plot.areaY(points, { x: "index", y: "time", y1: domain[0], fill: "url(#areaGradient)" }),
          Plot.lineY(points, { x: "index", y: "time", stroke: primary, strokeWidth: 2 }),
          Plot.dot(points, {
            x: "index",
            y: "time",
            fill: primary,
            r: 2.5,
          }),
          ...(selectedId != null
            ? [Plot.dot(points.filter((p) => p.id === selectedId), {
                x: "index",
                y: "time",
                fill: "#ffffff",
                stroke: primary,
                strokeWidth: 2,
                r: 5,
              })]
            : []),
          Plot.tip(
            points,
            Plot.pointerX({
              x: "index",
              y: "time",
              title: getTipTitle,
              fill: "oklch(0.15 0.02 290)",
              stroke: "oklch(0.7 0.2 290 / 0.3)",
              textPadding: 8,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              lineHeight: 1.4,
              pathFilter: "none",
              preferredAnchor: "top-right",
              dx: -8,
              dy: 8,
              pointerSize: 0,
            }),
          ),
          Plot.crosshairX(points, { x: "index", textStroke: "none", textFill: "none" }),
        ],
        style: {
          background: "transparent",
          color: muted,
          fontFamily: "var(--font-mono)",
          fontSize: "11px",
          overflow: "visible",
        },
        marginTop: MARGIN_TOP,
        marginBottom: MARGIN_BOTTOM,
        marginLeft: MARGIN_LEFT,
        marginRight: MARGIN_RIGHT,
      }}
      onPointClick={onPointSelect ? (i) => onPointSelect(points[i].id) : undefined}
      marginLeft={MARGIN_LEFT}
      marginRight={MARGIN_RIGHT}
      pointCount={points.length}
    />
  );
}
