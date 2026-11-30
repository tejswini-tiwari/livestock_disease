import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { MAHARASHTRA_PATH } from "@/data/mock";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface MapMarker {
  id: string;
  name: string;
  x: number;
  y: number;
  risk: "High" | "Medium" | "Low";
  value?: number;
  radius?: number;
}

const riskFill: Record<string, string> = {
  High: "var(--danger)",
  Medium: "var(--warning)",
  Low: "var(--success)",
};

export function MapLegend() {
  return (
    <div className="border-border bg-card flex flex-wrap items-center gap-4 rounded-sm border px-3 py-2 text-xs">
      {(["High", "Medium", "Low"] as const).map((r) => (
        <span key={r} className="flex items-center gap-1.5">
          <span
            className="inline-block size-3 rounded-full"
            style={{ backgroundColor: riskFill[r] }}
            aria-hidden
          />
          <span className="font-semibold">{r.toUpperCase()} RISK</span>
          <span className="text-muted-foreground">({r})</span>
        </span>
      ))}
    </div>
  );
}

export function MaharashtraMap({
  markers,
  selectedId,
  onSelect,
  mode = "marker",
  title = "Disease Risk Map",
  footer,
  height = "h-[460px]",
}: {
  markers: MapMarker[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  mode?: "marker" | "cluster";
  title?: string;
  footer?: ReactNode;
  height?: string;
}) {
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);

  const view = (
    <div
      className={cn(
        "border-border bg-info-soft/60 relative overflow-hidden rounded-sm border",
        full ? "h-[calc(100vh-8rem)]" : height,
      )}
    >
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full"
        role="img"
        aria-label={`${title} of Maharashtra showing district risk markers`}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M40 0 L0 0 0 40"
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.6"
              opacity="0.7"
            />
          </pattern>
        </defs>
        <rect width="800" height="500" fill="url(#grid)" />
        <g transform={`translate(400 250) scale(${zoom}) translate(-400 -250)`}>
          <path
            d={MAHARASHTRA_PATH}
            fill="var(--card)"
            stroke="var(--navy)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text x="628" y="118" fontSize="13" fill="var(--muted-foreground)">
            Vidarbha
          </text>
          <text x="352" y="268" fontSize="13" fill="var(--muted-foreground)">
            Marathwada
          </text>
          <text x="150" y="330" fontSize="13" fill="var(--muted-foreground)">
            Konkan
          </text>

          {markers.map((m) => {
            const active = selectedId === m.id;
            const r = mode === "cluster" ? (m.radius ?? 22) : active ? 11 : 8;
            return (
              <g
                key={m.id}
                role="button"
                tabIndex={0}
                aria-label={`${m.name}, ${m.risk} risk${m.value != null ? `, ${m.value} cases` : ""}`}
                onClick={() => onSelect?.(m.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect?.(m.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                {mode === "cluster" && (
                  <circle
                    cx={m.x}
                    cy={m.y}
                    r={r}
                    fill={riskFill[m.risk]}
                    opacity={active ? 0.35 : 0.2}
                    stroke={riskFill[m.risk]}
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                )}
                <circle
                  cx={m.x}
                  cy={m.y}
                  r={mode === "cluster" ? 6 : r}
                  fill={riskFill[m.risk]}
                  stroke="var(--card)"
                  strokeWidth="2"
                />
                {active && (
                  <circle
                    cx={m.x}
                    cy={m.y}
                    r={(mode === "cluster" ? 6 : r) + 6}
                    fill="none"
                    stroke="var(--navy)"
                    strokeWidth="2"
                  />
                )}
                <text
                  x={m.x}
                  y={m.y - (mode === "cluster" ? r + 6 : 13)}
                  fontSize="12"
                  textAnchor="middle"
                  fill="var(--navy)"
                  fontWeight={active ? 700 : 500}
                >
                  {m.name}
                </text>
                {m.value != null && (
                  <text
                    x={m.x}
                    y={m.y + (mode === "cluster" ? r + 16 : 24)}
                    fontSize="11"
                    textAnchor="middle"
                    fill="var(--muted-foreground)"
                  >
                    {m.value} cases
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <div className="absolute top-3 right-3 flex flex-col gap-1">
        <Button
          variant="outline"
          size="icon"
          className="bg-card size-8"
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}
        >
          <Plus className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-card size-8"
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))}
        >
          <Minus className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-card size-8"
          aria-label="Reset map view"
          onClick={() => setZoom(1)}
        >
          <RotateCcw className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-card size-8"
          aria-label="Toggle fullscreen map"
          onClick={() => setFull((f) => !f)}
        >
          <Maximize2 className="size-4" />
        </Button>
      </div>

      <p className="border-border bg-card/90 text-muted-foreground absolute bottom-3 left-3 rounded-sm border px-2 py-1 text-[11px]">
        Stylised Maharashtra reference map • Demonstration data
      </p>
    </div>
  );

  if (full) {
    return (
      <div className="bg-background fixed inset-0 z-50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">{title}</h2>
          <Button variant="outline" size="sm" onClick={() => setFull(false)}>
            Exit fullscreen
          </Button>
        </div>
        {view}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {view}
      {footer ?? <MapLegend />}
    </div>
  );
}
