import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Beef,
  Bell,
  Droplets,
  Loader2,
  RefreshCw,
  Syringe,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
import { useAuth } from "@/hooks/use-auth";
import { fetchOverviewApi } from "@/lib/api";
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
  const { isAuthenticated } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [disease, setDisease] = useState("LSD");
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard", "overview"],
    enabled: typeof window !== "undefined" && isAuthenticated,
    queryFn: () => fetchOverviewApi(false),
  });

  useEffect(() => {
    if (data?.districts.length && !selected) {
      setSelected(data.districts[0]?.id ?? null);
    }
  }, [data?.districts, selected]);

  const district = useMemo(
    () => data?.districts.find((d) => d.id === selected) ?? null,
    [data?.districts, selected],
  );

  const trendSeries = data?.trends[disease] ?? [];
  const trendDiseases = Object.keys(data?.trends ?? { FMD: [], LSD: [], HS: [], PPR: [] });

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await fetchOverviewApi(true);
      await refetch();
      toast.success("Dashboard data refreshed from backend.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to refresh data.");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Livestock Health Command Dashboard"
        subtitle={
          data
            ? `Disease surveillance overview — ${data.meta.scope}`
            : "State-wide disease surveillance and veterinary health overview"
        }
        right={
          <>
            <PrototypeNote />
            <div className="text-right text-xs">
              <p className="text-muted-foreground">Last Updated</p>
              <p className="text-navy font-semibold">
                {data?.meta.lastUpdated ?? "Loading..."}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={refreshing || isLoading}
              onClick={handleRefresh}
            >
              <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh Data
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div className="gov-card flex items-center justify-center gap-3 p-12">
          <Loader2 className="text-govblue size-6 animate-spin" />
          <span className="text-muted-foreground text-sm">Loading Madhya Pradesh surveillance data...</span>
        </div>
      ) : error || !data ? (
        <div className="gov-card p-6 text-sm text-danger">
          Unable to load dashboard overview: {error instanceof Error ? error.message : "Unknown error"}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total Livestock"
              value={data.kpis.totalLivestock.toLocaleString("en-IN")}
              sub="Registered animals"
              icon={Beef}
            />
            <KpiCard
              label="Active Cases"
              value={data.kpis.activeCases}
              sub={`${data.kpis.activeCaseRecords} active case records`}
              icon={Activity}
              tone="warning"
            />
            <KpiCard
              label="High-Risk Cases"
              value={data.kpis.highRiskCases}
              sub="Priority attention"
              icon={TriangleAlert}
              tone="danger"
            />
            <KpiCard
              label="Vaccination Coverage"
              value={`${data.kpis.vaccinationCoverage}%`}
              sub="Calculated from drive records"
              icon={Syringe}
              tone="success"
            />
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-3">
            <section className="gov-card p-4 xl:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="section-title">Disease Risk Map</h2>
                <span className="text-muted-foreground text-xs">
                  {data.meta.state} • DEMO DATA
                </span>
              </div>
              <div className="grid gap-3 lg:grid-cols-[1fr_260px]">
                <MaharashtraMap
                  markers={data.districts.map((d) => ({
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
                        <p className="text-muted-foreground text-xs">{district.division}</p>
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
                      <Row
                        label="Livestock"
                        value={district.totalLivestock.toLocaleString("en-IN")}
                      />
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
                {data.activeAlerts.slice(0, 4).map((a) => (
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
                {data.activeAlerts.length === 0 && (
                  <li className="text-muted-foreground py-6 text-center text-sm">
                    No active alerts in your assigned scope.
                  </li>
                )}
              </ul>
            </section>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-3">
            <section className="gov-card p-4 xl:col-span-2">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="section-title">Disease Trend (2021–2025)</h2>
                <Tabs value={disease} onValueChange={setDisease}>
                  <TabsList className="flex-wrap">
                    {trendDiseases.map((d) => (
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
                    data={trendSeries}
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
                DEMO DATA — Madhya Pradesh 2021–2025 historical veterinary surveillance trend.
              </p>
            </section>

            <section className="gov-card p-4">
              <div className="mb-3 flex items-center gap-2">
                <Droplets className="text-govblue size-4" aria-hidden="true" />
                <h2 className="section-title">Top Risk Areas</h2>
              </div>
              <ul className="divide-border divide-y">
                {data.topRiskAreas.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="text-sm font-semibold">{d.name}</p>
                      <p className="text-muted-foreground text-xs">{d.activeCases} active cases</p>
                    </div>
                    <StatusChip label={`${d.risk} Risk`} tone={riskTone(d.risk)} />
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground mt-2 text-xs">DEMO DATA • Calculated from cases</p>
            </section>
          </div>
        </>
      )}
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
