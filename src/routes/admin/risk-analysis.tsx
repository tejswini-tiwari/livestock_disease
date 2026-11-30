import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Brain, TriangleAlert } from "lucide-react";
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
import { StatusChip, riskTone } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RISK_FACTORS, RISK_FORECAST } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/risk-analysis")({
  head: () => ({
    meta: [
      { title: "AI Disease Risk Analysis | JeevSarthi" },
      {
        name: "description",
        content: "Decision-support risk assessment for livestock disease spread across districts.",
      },
      { property: "og:title", content: "AI Disease Risk Analysis | JeevSarthi" },
      {
        property: "og:description",
        content: "Risk factors, recommendations and a seven-day prototype risk forecast.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RiskAnalysis,
});

const bandColour: Record<string, string> = {
  High: "var(--danger)",
  Medium: "var(--warning)",
  Low: "var(--success)",
};

function RiskAnalysis() {
  const navigate = useNavigate();

  return (
    <AdminLayout>
      <PageHeader
        title="AI Disease Risk Analysis"
        subtitle="Decision-support view for livestock disease risk assessment."
        right={<PrototypeNote />}
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <section
          className="gov-card border-l-danger border-l-4 p-5"
          aria-labelledby="current-risk-heading"
        >
          <h2 id="current-risk-heading" className="section-title">
            Current Risk
          </h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="bg-danger-soft text-danger rounded-sm p-3" aria-hidden="true">
              <TriangleAlert className="size-8" />
            </span>
            <div>
              <p className="text-danger text-4xl leading-none font-bold">HIGH</p>
              <p className="text-foreground mt-1 text-sm font-semibold">Risk Level: HIGH</p>
            </div>
          </div>
          <p className="text-muted-foreground mt-4 text-xs">
            This is a decision-support indicator generated from prototype data. It is not a
            confirmed veterinary diagnosis.
          </p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Assessed Area</dt>
              <dd className="font-semibold">Amravati Division</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Primary Disease</dt>
              <dd className="font-semibold">Lumpy Skin Disease</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Assessment Date</dt>
              <dd className="font-semibold">30 Sep 2026</dd>
            </div>
          </dl>
        </section>

        <section className="gov-card p-5 xl:col-span-2">
          <h2 className="section-title">Risk Factors</h2>
          <ul className="mt-4 space-y-4">
            {RISK_FACTORS.map((f) => (
              <li key={f.label}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{f.label}</span>
                  <StatusChip label={f.level} tone={riskTone(f.level)} />
                </div>
                <Progress value={f.value} className="mt-2 h-2" aria-label={`${f.label}: ${f.level}`} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <section className="gov-card p-5">
          <div className="flex items-center gap-2">
            <Brain className="text-govblue size-4" aria-hidden="true" />
            <h2 className="section-title">AI Recommendation</h2>
          </div>
          <p className="bg-info-soft border-govblue/30 mt-3 rounded-sm border p-3 text-sm">
            “Prioritize veterinary verification and field surveillance in the identified high-risk
            area.”
          </p>
          <p className="text-muted-foreground mt-2 text-xs">
            Advisory output only. Field confirmation by a registered veterinarian is required before
            any response action.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              className="bg-navy hover:bg-govblue"
              onClick={() => toast.success("Demo alert generated successfully.")}
            >
              Generate Alert
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: "/admin/cases" })}>
              View Cases
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: "/admin/dashboard" })}>
              View Risk Map
            </Button>
          </div>
        </section>

        <section className="gov-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Risk Forecast — Next 7 Days</h2>
            <span className="text-muted-foreground text-xs">Prototype Forecast</span>
          </div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RISK_FORECAST} margin={{ top: 10, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} domain={[0, 100]} />
                <RTooltip
                  formatter={(v: number, _n, p) => [`${v} (${p.payload.band})`, "Risk score"]}
                  contentStyle={{ border: "1px solid var(--border)", borderRadius: 6, fontSize: 13 }}
                />
                <Bar dataKey="score" isAnimationActive={false} radius={[2, 2, 0, 0]}>
                  {RISK_FORECAST.map((d) => (
                    <Cell key={d.day} fill={bandColour[d.band]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            {(["High", "Medium", "Low"] as const).map((b) => (
              <span key={b} className="flex items-center gap-1.5">
                <span
                  className="inline-block size-3 rounded-sm"
                  style={{ backgroundColor: bandColour[b] }}
                  aria-hidden
                />
                {b}
              </span>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
