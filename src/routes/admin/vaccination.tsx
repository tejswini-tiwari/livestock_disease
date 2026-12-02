import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlarmClock, CircleCheck, Loader2, ShieldAlert, Syringe, TriangleAlert } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { KpiCard } from "@/components/gov/KpiCard";
import { StatusChip, statusTone } from "@/components/gov/StatusChip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, fetchVaccinationApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/vaccination")({
  head: () => ({
    meta: [
      { title: "Vaccination Coverage | JeevSarthi" },
      {
        name: "description",
        content:
          "District-wise livestock vaccination coverage, due doses and overdue follow-up tracking.",
      },
      { property: "og:title", content: "Vaccination Coverage | JeevSarthi" },
      {
        property: "og:description",
        content: "Coverage chart and district register for livestock vaccination drives.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Vaccination,
});

const statusColour: Record<string, string> = {
  Good: "var(--success)",
  "Needs Attention": "var(--warning)",
  Priority: "var(--danger)",
};

function Vaccination() {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "vaccination"],
    enabled: typeof window !== "undefined" && isAuthenticated,
    retry: false,
    queryFn: fetchVaccinationApi,
  });

  return (
    <AdminLayout>
      <PageHeader
        title="Vaccination Coverage"
        subtitle="Track district-wise vaccination progress against departmental targets."
        right={<PrototypeNote />}
      />

      {error instanceof ApiError && error.status === 403 ? (
        <div className="gov-card border-l-warning border-l-4 p-6">
          <div className="flex items-center gap-2 text-navy font-bold">
            <ShieldAlert className="text-warning size-5" />
            <span>Access Restricted by Role Permissions</span>
          </div>
          <p className="text-muted-foreground mt-2 text-sm">{error.message}</p>
        </div>
      ) : isLoading || !data ? (
        <div className="gov-card flex items-center justify-center gap-3 p-12">
          <Loader2 className="text-govblue size-6 animate-spin" />
          <span className="text-muted-foreground text-sm">Loading vaccination data...</span>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total Vaccinated"
              value={data.kpis.totalVaccinated.toLocaleString("en-IN")}
              sub="Animals covered"
              icon={Syringe}
              tone="success"
            />
            <KpiCard
              label="Coverage"
              value={`${data.kpis.coverage}%`}
              sub="Against target"
              icon={CircleCheck}
            />
            <KpiCard
              label="Due"
              value={data.kpis.due.toLocaleString("en-IN")}
              sub="Scheduled doses"
              icon={AlarmClock}
              tone="warning"
            />
            <KpiCard
              label="Overdue"
              value={data.kpis.overdue.toLocaleString("en-IN")}
              sub="Follow-up required"
              icon={TriangleAlert}
              tone="danger"
            />
          </div>

          <section className="gov-card mt-4 p-4">
            <h2 className="section-title mb-3">Vaccination Coverage by District</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.districtCoverage}
                  margin={{ top: 10, right: 12, bottom: 30, left: -16 }}
                >
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="district"
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} domain={[0, 100]} unit="%" />
                  <RTooltip
                    formatter={(v: number) => [`${v}%`, "Coverage"]}
                    contentStyle={{
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      fontSize: 13,
                    }}
                  />
                  <Bar dataKey="coverage" isAnimationActive={false} radius={[2, 2, 0, 0]}>
                    {data.districtCoverage.map((d) => (
                      <Cell key={d.district} fill={statusColour[d.status]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap gap-4 text-xs">
              {Object.entries(statusColour).map(([label, colour]) => (
                <span key={label} className="flex items-center gap-1.5">
                  <span
                    className="inline-block size-3 rounded-sm"
                    style={{ backgroundColor: colour }}
                    aria-hidden
                  />
                  {label}
                </span>
              ))}
            </div>
          </section>

          <section className="gov-card mt-4 overflow-hidden">
            <div className="border-border border-b px-4 py-3">
              <h2 className="section-title">District Vaccination Register</h2>
            </div>
            <div className="overflow-x-auto">
              <Table className="text-sm">
                <TableHeader>
                  <TableRow className="bg-surface">
                    <TableHead>District</TableHead>
                    <TableHead className="text-right">Target Animals</TableHead>
                    <TableHead className="text-right">Vaccinated</TableHead>
                    <TableHead className="text-right">Coverage</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.districtCoverage.map((v, i) => (
                    <TableRow key={v.district} className={cn(i % 2 === 1 && "bg-surface/60")}>
                      <TableCell className="font-semibold">{v.district}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {v.target.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {v.vaccinated.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {v.coverage}%
                      </TableCell>
                      <TableCell>
                        <StatusChip label={v.status} tone={statusTone(v.status)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </>
      )}
    </AdminLayout>
  );
}
