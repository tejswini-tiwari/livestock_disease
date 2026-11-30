import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, FlaskConical, Hourglass, Upload, X } from "lucide-react";
import { useState } from "react";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { KpiCard } from "@/components/gov/KpiCard";
import { StatusChip, statusTone } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SAMPLES, type Sample } from "@/data/mock";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/laboratory")({
  head: () => ({
    meta: [
      { title: "Laboratory Monitoring | JeevSarthi" },
      {
        name: "description",
        content:
          "Track livestock disease sample collection, laboratory testing progress and verified results.",
      },
      { property: "og:title", content: "Laboratory Monitoring | JeevSarthi" },
      {
        property: "og:description",
        content: "Sample register and result verification for district and regional laboratories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Laboratory,
});

function Laboratory() {
  const [samples, setSamples] = useState<Sample[]>(SAMPLES);
  const [openId, setOpenId] = useState<string | null>(null);
  const [verified, setVerified] = useState<string[]>([]);
  const active = samples.find((s) => s.id === openId) ?? null;

  const count = (fn: (s: Sample) => boolean) => samples.filter(fn).length;

  return (
    <AdminLayout>
      <PageHeader
        title="Laboratory Monitoring"
        subtitle="Track sample collection, testing progress and confirmed results."
        right={<PrototypeNote />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Pending Samples"
          value={24 + count((s) => s.status === "Pending") - 1}
          sub="Awaiting processing"
          icon={Hourglass}
          tone="warning"
        />
        <KpiCard
          label="Testing"
          value={18}
          sub="Currently in laboratory"
          icon={FlaskConical}
          tone="navy"
        />
        <KpiCard
          label="Completed"
          value={42}
          sub="Results issued"
          icon={CheckCircle2}
          tone="success"
        />
        <KpiCard
          label="Positive"
          value={9}
          sub="Confirmed detections"
          icon={FlaskConical}
          tone="danger"
        />
      </div>

      <section className="gov-card mt-4 overflow-hidden">
        <div className="border-border flex items-center justify-between border-b px-4 py-3">
          <h2 className="section-title">Sample Register</h2>
          <span className="text-muted-foreground text-xs">Select a sample to open details</span>
        </div>
        <div className="overflow-x-auto">
          <Table className="text-sm">
            <TableHeader>
              <TableRow className="bg-surface">
                <TableHead>Sample ID</TableHead>
                <TableHead>Animal ID</TableHead>
                <TableHead>Disease</TableHead>
                <TableHead>Collection Date</TableHead>
                <TableHead>Lab</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {samples.map((s, i) => (
                <TableRow
                  key={s.id}
                  tabIndex={0}
                  onClick={() => setOpenId(s.id)}
                  onKeyDown={(e) => e.key === "Enter" && setOpenId(s.id)}
                  className={cn("cursor-pointer", i % 2 === 1 && "bg-surface/60")}
                >
                  <TableCell className="text-govblue font-semibold">{s.id}</TableCell>
                  <TableCell>{s.animalId}</TableCell>
                  <TableCell>{s.disease}</TableCell>
                  <TableCell className="whitespace-nowrap">{s.collected}</TableCell>
                  <TableCell>{s.lab}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusChip label={s.status} tone={statusTone(s.status)} />
                      {verified.includes(s.id) && <StatusChip label="Verified" tone="success" />}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {active && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            className="bg-navy/40 absolute inset-0"
            aria-label="Close sample details"
            onClick={() => setOpenId(null)}
          />
          <aside className="bg-card border-border relative h-full w-full max-w-md overflow-y-auto border-l p-5 shadow-panel">
            <div className="flex items-start justify-between">
              <h2 className="section-title">Sample Details</h2>
              <button
                onClick={() => setOpenId(null)}
                aria-label="Close"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="text-navy mt-2 text-2xl font-bold">{active.id}</p>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Animal ID" value={active.animalId} />
              <Row label="Suspected Disease" value={active.disease} />
              <Row label="Collection Date" value={active.collected} />
              <Row label="Collected By" value={active.collectedBy} />
              <Row label="Laboratory" value={active.lab} />
              <Row label="Result" value={active.result} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusChip label={active.status} tone={statusTone(active.status)} />
              {verified.includes(active.id) && <StatusChip label="Verified" tone="success" />}
            </div>
            <div className="mt-6 grid gap-2">
              <Button
                className="bg-navy hover:bg-govblue"
                onClick={() => {
                  setSamples((prev) =>
                    prev.map((s) =>
                      s.id === active.id
                        ? { ...s, status: "Completed", result: "Negative (uploaded in demo)" }
                        : s,
                    ),
                  );
                  toast.success(`Result uploaded for sample ${active.id}.`);
                }}
              >
                <Upload className="size-4" /> Upload Result
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setVerified((v) => (v.includes(active.id) ? v : [...v, active.id]));
                  toast.success(`Sample ${active.id} marked as verified.`);
                }}
              >
                <CheckCircle2 className="size-4" /> Mark Verified
              </Button>
            </div>
            <p className="text-muted-foreground mt-4 text-xs">
              Prototype actions update local screen state only.
            </p>
          </aside>
        </div>
      )}
    </AdminLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border flex items-start justify-between gap-3 border-b pb-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
