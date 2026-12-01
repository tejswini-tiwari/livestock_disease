import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, FileSearch, Loader2, X } from "lucide-react";
import { useState } from "react";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { StatusChip, riskTone, statusTone } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CASE_STAGES } from "@/data/mock";
import { useAuth } from "@/hooks/use-auth";
import { createAlertApi, fetchCasesApi, updateCaseApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/cases")({
  head: () => ({
    meta: [
      { title: "Case Investigation | JeevSarthi" },
      {
        name: "description",
        content:
          "Track reported livestock disease cases from field report through laboratory result and response action.",
      },
      { property: "og:title", content: "Case Investigation | JeevSarthi" },
      {
        property: "og:description",
        content: "Searchable case register with a full veterinary investigation timeline.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cases,
});

function Cases() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [q, setQ] = useState("");
  const [disease, setDisease] = useState("all");
  const [district, setDistrict] = useState("all");
  const [status, setStatus] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "cases", { q, disease, district, status }],
    enabled: typeof window !== "undefined" && isAuthenticated,
    retry: false,
    queryFn: () => fetchCasesApi({ q, disease, district, status }),
  });

  const advanceMutation = useMutation({
    mutationFn: ({ id, nextStage }: { id: string; nextStage: number }) =>
      updateCaseApi(id, {
        stage: nextStage,
        status: nextStage >= 6 ? "Closed" : nextStage >= 5 ? "Verified" : "Under Review",
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "cases"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
      toast.success(`Case ${res.case.id} updated to stage ${res.case.stage}.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Permission denied or update failed.");
    },
  });

  const alertMutation = useMutation({
    mutationFn: createAlertApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "alerts"] });
      toast.success("Case alert generated successfully.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Unable to generate alert.");
    },
  });

  const rows = data?.cases ?? [];
  const districts = data?.districts ?? [];
  const diseases = data?.diseases ?? [];
  const active = rows.find((c) => c.id === openId) ?? null;

  return (
    <AdminLayout>
      <PageHeader
        title="Case Investigation"
        subtitle="Review reported livestock disease cases and track investigation progress."
        right={<PrototypeNote />}
      />

      <section className="gov-card mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="caseId">Case / Animal ID</Label>
            <Input
              id="caseId"
              className="bg-white"
              placeholder="Search e.g. JS-MP-2001"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Picker
            id="c-disease"
            label="Disease"
            value={disease}
            onChange={setDisease}
            options={[
              { value: "all", label: "All Diseases" },
              ...diseases.map((d) => ({ value: d.code, label: `${d.code} — ${d.name}` })),
            ]}
          />
          <Picker
            id="c-district"
            label="District"
            value={district}
            onChange={setDistrict}
            options={[
              { value: "all", label: "All Permitted Districts" },
              ...districts.map((d) => ({ value: d.name, label: d.name })),
            ]}
          />
          <Picker
            id="c-status"
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "Awaiting Lab", label: "Awaiting Lab" },
              { value: "Under Review", label: "Under Review" },
              { value: "Verified", label: "Verified" },
              { value: "Closed", label: "Closed" },
            ]}
          />
        </div>
      </section>

      {isLoading ? (
        <div className="gov-card flex items-center justify-center gap-3 p-12">
          <Loader2 className="text-govblue size-6 animate-spin" />
          <span className="text-muted-foreground text-sm">Loading cases...</span>
        </div>
      ) : error ? (
        <div className="gov-card p-6 text-sm text-danger">
          {error instanceof Error ? error.message : "Failed to load cases."}
        </div>
      ) : (
        <section className="gov-card overflow-hidden">
          <div className="border-border flex items-center justify-between border-b px-4 py-3">
            <h2 className="section-title">Case Register ({rows.length})</h2>
            <span className="text-muted-foreground text-xs">Select a row to open case details</span>
          </div>
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow className="bg-surface">
                  <TableHead>Case ID</TableHead>
                  <TableHead>Animal</TableHead>
                  <TableHead>Disease</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((c, i) => (
                  <TableRow
                    key={c.id}
                    tabIndex={0}
                    onClick={() => setOpenId(c.id)}
                    onKeyDown={(e) => e.key === "Enter" && setOpenId(c.id)}
                    className={cn("cursor-pointer", i % 2 === 1 && "bg-surface/60")}
                  >
                    <TableCell className="text-govblue font-semibold">{c.id}</TableCell>
                    <TableCell>
                      {c.animal} ({c.breed})
                      <span className="text-muted-foreground block text-xs">{c.animalId}</span>
                    </TableCell>
                    <TableCell>{c.disease}</TableCell>
                    <TableCell>
                      {c.location}
                      <span className="text-muted-foreground block text-xs">{c.district}</span>
                    </TableCell>
                    <TableCell>
                      <StatusChip label={c.risk} tone={riskTone(c.risk)} />
                    </TableCell>
                    <TableCell>
                      <StatusChip label={c.status} tone={statusTone(c.status)} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{c.updated}</TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                      No cases match the selected filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </section>
      )}

      {active && (
        <section className="gov-card mt-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileSearch className="text-govblue size-5" aria-hidden="true" />
              <h2 className="text-navy text-xl font-bold">CASE #{active.id}</h2>
            </div>
            <button
              onClick={() => setOpenId(null)}
              aria-label="Close case details"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>

          <dl className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Field label="Animal" value={`${active.animal} — ${active.breed} (${active.animalId})`} />
            <Field label="Disease" value={`${active.disease} (${active.affectedCount} affected)`} />
            <Field label="Location" value={`${active.location}, ${active.district}`} />
            <Field label="Reported By" value={active.reportedBy} />
            <div>
              <dt className="text-muted-foreground text-xs tracking-wider uppercase">Risk</dt>
              <dd className="mt-1">
                <StatusChip label={active.risk.toUpperCase()} tone={riskTone(active.risk)} />
              </dd>
            </div>
          </dl>

          <h3 className="section-title mt-6">Case Timeline</h3>
          <ol className="mt-3 flex flex-col gap-4 md:flex-row md:items-start">
            {CASE_STAGES.map((stage, idx) => {
              const done = idx + 1 < active.stage;
              const current = idx + 1 === active.stage;
              return (
                <li key={stage} className="flex flex-1 items-start gap-3 md:block">
                  <div className="flex items-center gap-2 md:mb-2">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                        done && "bg-success text-white border-success",
                        current && "bg-warning text-white border-warning",
                        !done && !current && "bg-muted text-muted-foreground border-border",
                      )}
                      aria-hidden="true"
                    >
                      {done ? <Check className="size-4" /> : idx + 1}
                    </span>
                    <span
                      className={cn(
                        "hidden h-0.5 flex-1 md:block",
                        done ? "bg-success" : "bg-border",
                      )}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <p
                      className={cn(
                        "text-sm font-semibold",
                        current ? "text-warning" : done ? "text-success" : "text-muted-foreground",
                      )}
                    >
                      {stage}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {done ? "Completed" : current ? "In progress" : "Pending"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <StatusChip
              label={`Current status: ${active.status.toUpperCase()}`}
              tone={statusTone(active.status)}
            />
            <div className="ml-auto flex flex-wrap gap-2">
              {active.stage < 6 && (
                <Button
                  variant="outline"
                  disabled={advanceMutation.isPending}
                  onClick={() =>
                    advanceMutation.mutate({
                      id: active.id,
                      nextStage: Math.min(6, active.stage + 1),
                    })
                  }
                >
                  Advance Investigation Stage
                </Button>
              )}
              <Button
                className="bg-navy hover:bg-govblue"
                disabled={alertMutation.isPending}
                onClick={() =>
                  alertMutation.mutate({
                    title: `Case Alert — ${active.disease}`,
                    description: `Investigation escalated for ${active.id} (${active.animalId}) in ${active.location}, ${active.district}.`,
                    severity:
                      active.risk === "High"
                        ? "HIGH"
                        : active.risk === "Medium"
                          ? "MEDIUM"
                          : "LOW",
                    location: active.district,
                  })
                }
              >
                Generate Alert
              </Button>
            </div>
          </div>
        </section>
      )}
    </AdminLayout>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs tracking-wider uppercase">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  );
}

function Picker({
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
