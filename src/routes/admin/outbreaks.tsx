import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CircleDot, SearchCheck, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { KpiCard } from "@/components/gov/KpiCard";
import { MaharashtraMap } from "@/components/gov/MaharashtraMap";
import { StatusChip, riskTone, statusTone } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import { CLUSTERS, DISTRICTS } from "@/data/mock";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/outbreaks")({
  head: () => ({
    meta: [
      { title: "Outbreak Intelligence | JeevSarthi" },
      {
        name: "description",
        content: "Identify livestock disease clusters and prioritise field response teams.",
      },
      { property: "og:title", content: "Outbreak Intelligence | JeevSarthi" },
      {
        property: "og:description",
        content: "Cluster map and investigation panel for livestock disease outbreaks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Outbreaks,
});

function Outbreaks() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>("JS-1048");
  const cluster = CLUSTERS.find((c) => c.id === selected) ?? null;

  const markers = CLUSTERS.map((c) => {
    const d = DISTRICTS.find((x) => x.name === c.district);
    return {
      id: c.id,
      name: `#${c.id}`,
      x: d?.x ?? 400,
      y: d?.y ?? 250,
      risk: c.risk,
      value: c.cases,
      radius: c.radius,
    };
  });

  return (
    <AdminLayout>
      <PageHeader
        title="Outbreak Intelligence"
        subtitle="Identify disease clusters and prioritize field response."
        right={<PrototypeNote />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Detected Clusters" value={CLUSTERS.length} icon={CircleDot} />
        <KpiCard
          label="High Priority"
          value={CLUSTERS.filter((c) => c.priority === "High Priority").length}
          icon={ShieldAlert}
          tone="danger"
        />
        <KpiCard
          label="Under Investigation"
          value={CLUSTERS.filter((c) => c.priority === "Under Investigation").length}
          icon={SearchCheck}
          tone="warning"
        />
        <KpiCard
          label="Resolved"
          value={CLUSTERS.filter((c) => c.priority === "Resolved").length}
          icon={CircleDot}
          tone="success"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_320px]">
        <section className="gov-card p-4">
          <h2 className="section-title mb-3">Outbreak Cluster Map</h2>
          <MaharashtraMap
            markers={markers}
            mode="cluster"
            selectedId={selected}
            onSelect={setSelected}
            title="Outbreak Cluster Map"
            height="h-[520px]"
          />
        </section>

        <aside className="gov-card h-fit p-4">
          {cluster ? (
            <>
              <div className="flex items-start justify-between">
                <h2 className="section-title">Cluster Details</h2>
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close cluster details"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <p className="text-navy mt-2 text-lg font-bold">Cluster #{cluster.id}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <Row label="Disease" value={cluster.disease} />
                <Row label="Area" value={cluster.area} />
                <Row label="District" value={cluster.district} />
                <Row label="Reported Cases" value={`${cluster.cases} suspected`} />
                <Row label="Last Updated" value={cluster.updated} />
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusChip label={`Risk: ${cluster.risk}`} tone={riskTone(cluster.risk)} />
                <StatusChip label={cluster.priority} tone={statusTone(cluster.priority)} />
              </div>
              <div className="mt-4 grid gap-2">
                <Button
                  className="bg-navy hover:bg-govblue"
                  onClick={() => navigate({ to: "/admin/cases" })}
                >
                  Open Cases
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.success(`Demo alert generated for cluster #${cluster.id}.`)}
                >
                  Generate Alert
                </Button>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-sm">
              Select a cluster on the map or in the list below to open the investigation panel.
            </p>
          )}
        </aside>
      </div>

      <section className="gov-card mt-4 p-4">
        <h2 className="section-title mb-3">Detected Clusters</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CLUSTERS.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelected(c.id)}
              className={`border-border rounded-sm border border-l-4 p-3 text-left transition-colors duration-150 ${
                selected === c.id ? "bg-info-soft" : "bg-card hover:bg-surface"
              }`}
              style={{
                borderLeftColor:
                  c.risk === "High"
                    ? "var(--danger)"
                    : c.risk === "Medium"
                      ? "var(--warning)"
                      : "var(--success)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-navy font-bold">Cluster #{c.id}</p>
                <StatusChip label={`${c.risk} Risk`} tone={riskTone(c.risk)} />
              </div>
              <p className="mt-1 text-sm font-semibold">{c.disease}</p>
              <p className="text-muted-foreground text-xs">
                {c.cases} suspected cases • {c.area}
              </p>
              <span className="text-govblue mt-2 inline-block text-xs font-semibold underline-offset-2">
                Investigate →
              </span>
            </button>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
