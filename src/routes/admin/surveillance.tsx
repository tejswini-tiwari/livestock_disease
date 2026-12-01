import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Filter, Loader2, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { MaharashtraMap } from "@/components/gov/MaharashtraMap";
import { StatusChip, riskTone } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ANIMALS } from "@/data/mock";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, fetchSurveillanceApi } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/surveillance")({
  head: () => ({
    meta: [
      { title: "Live Disease Surveillance | JeevSarthi" },
      {
        name: "description",
        content:
          "Monitor reported livestock disease activity across monitored districts of Madhya Pradesh.",
      },
      { property: "og:title", content: "Live Disease Surveillance | JeevSarthi" },
      {
        property: "og:description",
        content: "Filterable surveillance map of reported livestock disease activity.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Surveillance,
});

const RANGES = [
  { label: "Last 7 Days", days: 7 },
  { label: "Last 30 Days", days: 30 },
  { label: "Last 90 Days", days: 90 },
];

function Surveillance() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [disease, setDisease] = useState("all");
  const [district, setDistrict] = useState("all");
  const [animal, setAnimal] = useState("all");
  const [range, setRange] = useState("Last 30 Days");
  const [applied, setApplied] = useState({
    disease: "all",
    district: "all",
    animal: "all",
    range: "Last 30 Days",
  });
  const [selected, setSelected] = useState<string | null>(null);

  const days = RANGES.find((r) => r.label === applied.range)?.days ?? 30;

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "surveillance", applied],
    enabled: typeof window !== "undefined" && isAuthenticated,
    retry: false,
    queryFn: () =>
      fetchSurveillanceApi({
        disease: applied.disease,
        district: applied.district,
        animal: applied.animal,
        days,
      }),
  });

  const rows = data?.reports ?? [];
  const districts = data?.districts ?? [];
  const diseases = data?.diseases ?? [];

  const markers = rows.map((r) => ({
    id: r.id,
    name: `${r.district} • ${r.disease}`,
    x: r.x,
    y: r.y,
    risk: r.risk,
    value: r.cases,
  }));

  const active = rows.find((r) => r.id === selected) ?? null;

  return (
    <AdminLayout>
      <PageHeader
        title="Live Disease Surveillance"
        subtitle="Monitor reported livestock disease activity across monitored districts of Madhya Pradesh."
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
      ) : (
        <>
          <section className="gov-card mb-4 p-4">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <FilterSelect
                id="f-disease"
                label="Disease"
                value={disease}
                onChange={setDisease}
                options={[
                  { value: "all", label: "All Diseases" },
                  ...diseases.map((d) => ({ value: d.code, label: `${d.code} — ${d.name}` })),
                ]}
              />
              <FilterSelect
                id="f-district"
                label="District"
                value={district}
                onChange={setDistrict}
                options={[
                  { value: "all", label: "All Permitted Districts" },
                  ...districts.map((d) => ({ value: d.name, label: d.name })),
                ]}
              />
              <FilterSelect
                id="f-animal"
                label="Animal"
                value={animal}
                onChange={setAnimal}
                options={[
                  { value: "all", label: "All Animals" },
                  ...ANIMALS.map((a) => ({ value: a, label: a })),
                ]}
              />
              <FilterSelect
                id="f-range"
                label="Date Range"
                value={range}
                onChange={setRange}
                options={RANGES.map((r) => ({ value: r.label, label: r.label }))}
              />
              <div className="flex items-end">
                <Button
                  className="bg-navy hover:bg-govblue w-full"
                  onClick={() => {
                    setApplied({ disease, district, animal, range });
                    setSelected(null);
                    toast.success("Surveillance filters applied.");
                  }}
                >
                  <Filter className="size-4" /> Apply Filters
                </Button>
              </div>
            </div>
          </section>

          {isLoading ? (
            <div className="gov-card flex items-center justify-center gap-3 p-12">
              <Loader2 className="text-govblue size-6 animate-spin" />
              <span className="text-muted-foreground text-sm">Loading surveillance reports...</span>
            </div>
          ) : (
            <>
              <section className="gov-card p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="section-title">Surveillance Map</h2>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      variant={applied.disease === "all" ? "default" : "outline"}
                      onClick={() => {
                        setDisease("all");
                        setApplied((a) => ({ ...a, disease: "all" }));
                      }}
                    >
                      All
                    </Button>
                    {diseases.map((d) => (
                      <Button
                        key={d.code}
                        size="sm"
                        variant={applied.disease === d.code ? "default" : "outline"}
                        onClick={() => {
                          setDisease(d.code);
                          setApplied((a) => ({ ...a, disease: d.code }));
                        }}
                      >
                        {d.code}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-[1fr_280px]">
                  <MaharashtraMap
                    markers={markers}
                    selectedId={selected}
                    onSelect={setSelected}
                    title="Surveillance Map"
                    height="h-[520px]"
                  />
                  <aside className="border-border bg-surface h-fit rounded-sm border p-3">
                    {active ? (
                      <>
                        <div className="flex items-start justify-between">
                          <h3 className="section-title">Report {active.id}</h3>
                          <button
                            onClick={() => setSelected(null)}
                            aria-label="Close report details"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                        <dl className="mt-3 space-y-2 text-sm">
                          <Row label="Disease" value={`${active.disease} (${active.diseaseName})`} />
                          <Row label="Location" value={active.district} />
                          <Row label="Animal" value={active.animal} />
                          <Row label="Affected" value={String(active.cases)} />
                          <Row label="Last Reported" value={active.lastReported} />
                        </dl>
                        <div className="mt-3">
                          <StatusChip label={`${active.risk} Risk`} tone={riskTone(active.risk)} />
                        </div>
                        <Button
                          size="sm"
                          className="bg-navy hover:bg-govblue mt-3 w-full"
                          onClick={() => navigate({ to: "/admin/cases" })}
                        >
                          Open Case
                        </Button>
                      </>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        Select a map marker to view disease, location, case count, risk level and
                        last reported date. Showing {rows.length} report
                        {rows.length === 1 ? "" : "s"} for the selected filters.
                      </p>
                    )}
                  </aside>
                </div>
              </section>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {(data?.totals ?? []).map((t) => (
                  <div key={t.code} className="gov-card p-4">
                    <p className="text-navy text-sm font-bold">{t.code}</p>
                    <p className="text-muted-foreground text-xs">{t.name}</p>
                    <p className="text-navy mt-2 text-3xl font-bold tabular-nums">{t.cases}</p>
                    <p className="text-muted-foreground text-xs">Cases in selected period</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </AdminLayout>
  );
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full bg-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
