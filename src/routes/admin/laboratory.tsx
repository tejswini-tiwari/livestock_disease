import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FlaskConical, Hourglass, Loader2, ShieldAlert, Upload, X } from "lucide-react";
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
import { useAuth } from "@/hooks/use-auth";
import { ApiError, fetchSamplesApi, updateSampleApi, verifySampleApi } from "@/lib/api";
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
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "samples"],
    enabled: typeof window !== "undefined" && isAuthenticated,
    retry: false,
    queryFn: fetchSamplesApi,
  });

  const uploadMutation = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      updateSampleApi(id, {
        status: "Completed",
        result: "Negative — Lab test completed (DEMO DATA)",
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "samples"] });
      toast.success(`Result uploaded for sample ${res.sample.id}.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Permission denied or update failed.");
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (id: string) => verifySampleApi(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "samples"] });
      toast.success(`Sample ${res.sample.id} marked as verified.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Permission denied or verify failed.");
    },
  });

  const samples = data?.samples ?? [];
  const active = samples.find((s) => s.id === openId) ?? null;

  return (
    <AdminLayout>
      <PageHeader
        title="Laboratory Monitoring"
        subtitle="Track sample collection, testing progress and confirmed results."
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
          <span className="text-muted-foreground text-sm">Loading laboratory samples...</span>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Pending Samples"
              value={data.kpis.pending}
              sub="Awaiting processing"
              icon={Hourglass}
              tone="warning"
            />
            <KpiCard
              label="Testing"
              value={data.kpis.testing}
              sub="Currently in laboratory"
              icon={FlaskConical}
              tone="navy"
            />
            <KpiCard
              label="Completed"
              value={data.kpis.completed}
              sub="Results issued"
              icon={CheckCircle2}
              tone="success"
            />
            <KpiCard
              label="Positive"
              value={data.kpis.positive}
              sub="Confirmed detections"
              icon={FlaskConical}
              tone="danger"
            />
          </div>

          <section className="gov-card mt-4 overflow-hidden">
            <div className="border-border flex items-center justify-between border-b px-4 py-3">
              <h2 className="section-title">Sample Register ({samples.length})</h2>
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
                      <TableCell>
                        {s.animalId}
                        <span className="text-muted-foreground block text-xs">{s.district}</span>
                      </TableCell>
                      <TableCell>{s.disease}</TableCell>
                      <TableCell className="whitespace-nowrap">{s.collected}</TableCell>
                      <TableCell>{s.lab}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <StatusChip label={s.status} tone={statusTone(s.status)} />
                          {s.verified && <StatusChip label="Verified" tone="success" />}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </>
      )}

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
              <Row label="Case ID" value={active.caseId} />
              <Row label="Animal ID" value={active.animalId} />
              <Row label="District" value={active.district} />
              <Row label="Suspected Disease" value={active.disease} />
              <Row label="Collection Date" value={active.collected} />
              <Row label="Collected By" value={active.collectedBy} />
              <Row label="Laboratory" value={active.lab} />
              <Row label="Result" value={active.result} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusChip label={active.status} tone={statusTone(active.status)} />
              {active.verified && <StatusChip label="Verified" tone="success" />}
            </div>
            <div className="mt-6 grid gap-2">
              <Button
                className="bg-navy hover:bg-govblue"
                disabled={uploadMutation.isPending}
                onClick={() => uploadMutation.mutate({ id: active.id })}
              >
                <Upload className="size-4" />{" "}
                {uploadMutation.isPending ? "Uploading..." : "Upload Result"}
              </Button>
              <Button
                variant="outline"
                disabled={verifyMutation.isPending || active.verified}
                onClick={() => verifyMutation.mutate(active.id)}
              >
                <CheckCircle2 className="size-4" />{" "}
                {active.verified ? "Already Verified" : "Mark Verified"}
              </Button>
            </div>
            <p className="text-muted-foreground mt-4 text-xs">
              Role-protected actions enforced by the JeevSarthi backend (Admin &amp; Lab Officer).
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
