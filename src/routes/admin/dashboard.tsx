import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  Beef,
  Bell,
  Droplets,
  RefreshCw,
  Syringe,
  TriangleAlert,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { KpiCard } from "@/components/gov/KpiCard";
import { MaharashtraMap } from "@/components/gov/MaharashtraMap";
import { StatusChip, riskTone } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ALERTS, DISEASE_TREND, DISTRICTS, LAST_UPDATED } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Livestock Health Command Dashboard | JeevSarthi" },
      {
        name: "description",
        content:
          "State-wide livestock disease surveillance overview with risk map, active alerts and disease trends.",
      },
      { property: "og:title", content: "Livestock Health Command Dashboard | JeevSarthi" },
      {
        property: "og:description",
        content: "Risk map, KPIs, alerts and disease trends for livestock health monitoring.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>("amravati");
  const [disease, setDisease] = useState("LSD");
  const [updated, setUpdated] = useState(LAST_UPDATED);

  const district = useMemo(() => DISTRICTS.find((d) => d.id === selected) ?? null, [selected]);
  const topRisk = useMemo(
    () => [...DISTRICTS].sort((a, b) => b.activeCases - a.activeCases).slice(0, 6),
    [],
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Livestock Health Command Dashboard"
        subtitle="State-wide disease surveillance and veterinary health overview"
        right={
          <>
            <PrototypeNote />
            <div className="text-right text-xs">
              <p className="text-muted-foreground">Last Updated</p>
              <p className="text-navy font-semibold">{updated}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setUpdated("30 Sep 2026 | 14:42 IST");
                toast.success("Prototype data refreshed.");
              }}
            >
              <RefreshCw className="size-4" /> Refresh Data
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Livestock" value="1,24,580" sub="Registered animals" icon={Beef} />
        <KpiCard
          label="Active Cases"
          value="328"
          sub="Under monitoring"
          icon={Activity}
          tone="warning"
        />
        <KpiCard
          label="High-Risk Cases"
          value="47"
          sub="Priority attention"
          icon={TriangleAlert}
          tone="danger"
        />
        <KpiCard
          label="Vaccination Coverage"
          value="78%"
          sub="Current coverage"
          icon={Syringe}
          tone="success"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="gov-card p-4 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Disease Risk Map</h2>
            <span className="text-muted-foreground text-xs">Maharashtra • Prototype view</span>
          </div>
          <div className="grid gap-3 lg:grid-cols-[1fr_260px]">
            <MaharashtraMap
              markers={DISTRICTS.map((d) => ({
                id: d.id,
                name: d.name,
                x: d.x,
                y: d.y,
                risk: d.risk,
              }))}
              selectedId={selected}
              onSelect={setSelected}
            />
            {district && (
              <aside className="border-border bg-surface h-fit rounded-sm border p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-muted-foreground text-[11px] tracking-wider uppercase">
                      District
                    </p>
                    <p className="text-navy text-lg font-bold">{district.name}</p>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    aria-label="Close district details"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <Row label="Active Cases" value={String(district.activeCases)} />
                  <Row label="High Risk" value={String(district.highRisk)} />
                  <Row label="Vaccination" value={`${district.vaccination}%`} />
                  <Row label="Major Risk" value={district.majorRisk} />
                </dl>
                <div className="mt-3">
                  <StatusChip label={`${district.risk} Risk`} tone={riskTone(district.risk)} />
                </div>
                <Button
                  size="sm"
                  className="bg-navy hover:bg-govblue mt-3 w-full"
                  onClick={() => navigate({ to: "/admin/cases" })}
                >
                  View District Details
                </Button>
              </aside>
            )}
          </div>
        </section>

        <section className="gov-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <Bell className="text-govblue size-4" aria-hidden="true" />
            <h2 className="section-title">Active Alerts</h2>
          </div>
          <ul className="space-y-3">
            {ALERTS.filter((a) => a.status === "Active")
              .slice(0, 4)
              .map((a) => (
                <li
                  key={a.id}
                  className="border-border bg-card rounded-sm border border-l-4 p-3"
                  style={{
                    borderLeftColor:
                      a.severity === "HIGH"
                        ? "var(--danger)"
                        : a.severity === "MEDIUM"
                          ? "var(--warning)"
                          : "var(--success)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-navy text-sm font-bold uppercase">{a.title}</p>
                    <StatusChip
                      label={a.severity}
                      tone={
                        a.severity === "HIGH"
                          ? "danger"
                          : a.severity === "MEDIUM"
                            ? "warning"
                            : "success"
                      }
                    />
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">{a.description}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs">
                      <span className="text-muted-foreground">Location: </span>
                      <span className="font-semibold">{a.location}</span>
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate({ to: "/admin/alerts" })}
                    >
                      View
                    </Button>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="gov-card p-4 xl:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="section-title">Disease Trend (2021–2025)</h2>
            <Tabs value={disease} onValueChange={setDisease}>
              <TabsList>
                {Object.keys(DISEASE_TREND).map((d) => (
                  <TabsTrigger key={d} value={d}>
                    {d}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={DISEASE_TREND[disease] ?? []}
                margin={{ top: 10, right: 12, bottom: 0, left: -12 }}
              >
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="year" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <RTooltip
                  contentStyle={{
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    fontSize: 13,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="cases"
                  stroke="var(--govblue)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                  name={`${disease} reported cases`}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-muted-foreground mt-2 text-xs">
            Prototype Analytics — demonstration figures only.
          </p>
        </section>

        <section className="gov-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <Droplets className="text-govblue size-4" aria-hidden="true" />
            <h2 className="section-title">Top Risk Areas</h2>
          </div>
          <ul className="divide-border divide-y">
            {topRisk.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-sm font-semibold">{d.name}</p>
                  <p className="text-muted-foreground text-xs">{d.activeCases} cases</p>
                </div>
                <StatusChip label={`${d.risk} Risk`} tone={riskTone(d.risk)} />
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-2 text-xs">Prototype Analytics</p>
        </section>
      </div>
    </AdminLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
