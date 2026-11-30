import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, CircleCheck, Pill, ShieldAlert, Syringe } from "lucide-react";
import { useMemo, useState } from "react";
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
import { DRUG_RECORDS } from "@/data/mock";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/drug-monitoring")({
  head: () => ({
    meta: [
      { title: "Drug & MRL Compliance Monitoring | JeevSarthi" },
      {
        name: "description",
        content:
          "Monitor veterinary medicine usage and withdrawal-period status before food-chain clearance.",
      },
      { property: "og:title", content: "Drug & MRL Compliance Monitoring | JeevSarthi" },
      {
        property: "og:description",
        content: "Withdrawal-period tracking for treated livestock across monitored districts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DrugMonitoring,
});

function DrugMonitoring() {
  const [filter, setFilter] = useState<"all" | "ACTIVE WITHDRAWAL" | "CLEARED" | "REVIEW REQUIRED">(
    "all",
  );
  const [selected, setSelected] = useState<string | null>("COW-1024");

  const rows = useMemo(
    () => DRUG_RECORDS.filter((r) => filter === "all" || r.status === filter),
    [filter],
  );
  const active = DRUG_RECORDS.find((r) => r.animalId === selected) ?? null;

  return (
    <AdminLayout>
      <PageHeader
        title="Drug & MRL Compliance Monitoring"
        subtitle="Monitor veterinary medicine usage and withdrawal-period status."
        right={<PrototypeNote />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active Treatments" value="186" sub="Under veterinary care" icon={Syringe} />
        <KpiCard
          label="Withdrawal Active"
          value="32"
          sub="Not cleared for food chain"
          icon={CalendarClock}
          tone="warning"
        />
        <KpiCard
          label="High-Risk Medicine Use"
          value="8"
          sub="Requires review"
          icon={ShieldAlert}
          tone="danger"
        />
        <KpiCard
          label="Due for Clearance"
          value="14"
          sub="Within next 48 hours"
          icon={CircleCheck}
          tone="success"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_330px]">
        <section className="gov-card overflow-hidden">
          <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="section-title">Treatment & Withdrawal Register</h2>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "ACTIVE WITHDRAWAL", "CLEARED", "REVIEW REQUIRED"] as const).map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={filter === f ? "default" : "outline"}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "All" : f}
                </Button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow className="bg-surface">
                  <TableHead>Animal ID</TableHead>
                  <TableHead>Species</TableHead>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Dose</TableHead>
                  <TableHead>Prescription Date</TableHead>
                  <TableHead>Withdrawal Period</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r, i) => (
                  <TableRow
                    key={r.animalId}
                    tabIndex={0}
                    onClick={() => setSelected(r.animalId)}
                    onKeyDown={(e) => e.key === "Enter" && setSelected(r.animalId)}
                    className={cn(
                      "cursor-pointer",
                      i % 2 === 1 && "bg-surface/60",
                      selected === r.animalId && "bg-info-soft",
                    )}
                  >
                    <TableCell className="text-govblue font-semibold">{r.animalId}</TableCell>
                    <TableCell>{r.species}</TableCell>
                    <TableCell>{r.medicine}</TableCell>
                    <TableCell>{r.dose}</TableCell>
                    <TableCell className="whitespace-nowrap">{r.prescribed}</TableCell>
                    <TableCell>{r.withdrawal}</TableCell>
                    <TableCell>
                      <StatusChip label={r.status} tone={statusTone(r.status)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <aside className="gov-card border-l-warning h-fit border-l-4 p-4">
          <div className="flex items-center gap-2">
            <Pill className="text-warning size-4" aria-hidden="true" />
            <h2 className="section-title">Withdrawal Alert</h2>
          </div>
          {active ? (
            <>
              <dl className="mt-3 space-y-2.5 text-sm">
                <Row label="Animal" value={active.animalId} />
                <Row label="Species" value={active.species} />
                <Row label="Medicine" value={active.medicine} />
                <Row label="Prescribed By" value={active.vet} />
                <Row label="District" value={active.district} />
                <Row
                  label="Withdrawal Remaining"
                  value={
                    active.remainingDays > 0 ? `${active.remainingDays} Days` : "None — completed"
                  }
                />
              </dl>
              <div className="mt-3">
                <StatusChip label={active.status} tone={statusTone(active.status)} />
              </div>
              <p className="bg-surface border-border mt-3 rounded-sm border p-3 text-xs">
                {active.status === "CLEARED"
                  ? "Withdrawal period has been completed. Food-chain clearance conditions are met for this prototype record."
                  : "Withdrawal period is currently active. Food-chain clearance is not yet due."}
              </p>
              <div className="mt-4 grid gap-2">
                <Button
                  className="bg-navy hover:bg-govblue"
                  onClick={() => toast.info("Prescription record opened (demo).")}
                >
                  View Prescription
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.info("Animal record opened (demo).")}
                >
                  View Animal Record
                </Button>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground mt-3 text-sm">Select a row to view details.</p>
          )}
          <p className="text-muted-foreground mt-4 text-xs">
            This screen monitors withdrawal and compliance status only. No residue laboratory
            measurements are claimed.
          </p>
        </aside>
      </div>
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
