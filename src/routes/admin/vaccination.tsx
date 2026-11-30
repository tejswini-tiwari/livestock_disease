import { createFileRoute } from "@tanstack/react-router";
import { AlarmClock, CircleCheck, Syringe, TriangleAlert } from "lucide-react";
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
import { VACCINATION } from "@/data/mock";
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
  return (
    <AdminLayout>
      <PageHeader
        title="Vaccination Coverage"
        subtitle="Track district-wise vaccination progress against departmental targets."
        right={<PrototypeNote />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Vaccinated"
          value="96,200"
          sub="Animals covered"
          icon={Syringe}
          tone="success"
        />
        <KpiCard label="Coverage" value="78%" sub="Against target" icon={CircleCheck} />
        <KpiCard label="Due" value="8,430" sub="Scheduled doses" icon={AlarmClock} tone="warning" />
        <KpiCard
          label="Overdue"
          value="2,140"
          sub="Follow-up required"
          icon={TriangleAlert}
          tone="danger"
        />
      </div>

      <section className="gov-card mt-4 p-4">
        <h2 className="section-title mb-3">Vaccination Coverage by District</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={VACCINATION} margin={{ top: 10, right: 12, bottom: 30, left: -16 }}>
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
                contentStyle={{ border: "1px solid var(--border)", borderRadius: 6, fontSize: 13 }}
              />
              <Bar dataKey="coverage" isAnimationActive={false} radius={[2, 2, 0, 0]}>
                {VACCINATION.map((d) => (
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
              {VACCINATION.map((v, i) => (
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
    </AdminLayout>
  );
}
