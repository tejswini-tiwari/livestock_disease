import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Loader2, Send, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { KpiCard } from "@/components/gov/KpiCard";
import { StatusChip } from "@/components/gov/StatusChip";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  createAlertApi,
  fetchAlertsApi,
  markAlertReadApi,
  type AlertItem,
} from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/alerts")({
  head: () => ({
    meta: [
      { title: "Alert Management | JeevSarthi" },
      {
        name: "description",
        content: "Review and issue livestock disease and drug compliance alerts to field teams.",
      },
      { property: "og:title", content: "Alert Management | JeevSarthi" },
      {
        property: "og:description",
        content: "Issue demo alerts to farmers, veterinarians, field workers and officials.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Alerts,
});

const AUDIENCES = ["Farmers", "Veterinarians", "Field Workers", "Officials"];
const CHANNELS = ["SMS", "App Notification", "Portal Alert"];

function Alerts() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [notifyFor, setNotifyFor] = useState<AlertItem | null>(null);
  const [audience, setAudience] = useState<string[]>(["Farmers", "Veterinarians"]);
  const [channels, setChannels] = useState<string[]>(["SMS", "Portal Alert"]);
  const [message, setMessage] = useState("");
  const [sentSession, setSentSession] = useState(0);

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", "alerts"],
    enabled: typeof window !== "undefined" && isAuthenticated,
    queryFn: fetchAlertsApi,
  });

  const readMutation = useMutation({
    mutationFn: markAlertReadApi,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "alerts"] });
      toast.info(`Alert ${res.alert.id} marked as read.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Permission denied.");
    },
  });

  const createMutation = useMutation({
    mutationFn: createAlertApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "alerts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
      setSentSession((n) => n + 1);
      setNotifyFor(null);
      toast.success("Alert dispatched and logged on backend.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Permission denied.");
    },
  });

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const tone = (s: string) => (s === "HIGH" ? "danger" : s === "MEDIUM" ? "warning" : "success");
  const alerts = data?.alerts ?? [];

  return (
    <AdminLayout>
      <PageHeader
        title="Alert Management"
        subtitle="Review and issue disease and compliance alerts across Madhya Pradesh."
        right={<PrototypeNote />}
      />

      {isLoading || !data ? (
        <div className="gov-card flex items-center justify-center gap-3 p-12">
          <Loader2 className="text-govblue size-6 animate-spin" />
          <span className="text-muted-foreground text-sm">Loading alerts...</span>
        </div>
      ) : error ? (
        <div className="gov-card p-6 text-sm text-danger">
          {error instanceof Error ? error.message : "Unable to load alerts."}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Active Alerts"
              value={data.kpis.activeAlerts}
              sub="Awaiting action"
              icon={Bell}
              tone="warning"
            />
            <KpiCard
              label="High Priority"
              value={data.kpis.highPriority}
              sub="Immediate response"
              icon={ShieldAlert}
              tone="danger"
            />
            <KpiCard
              label="Unread Alerts"
              value={data.kpis.unread}
              sub={`+${sentSession} issued this session`}
              icon={Send}
            />
            <KpiCard
              label="Resolved"
              value={data.kpis.resolved}
              sub="Closed alerts"
              icon={CheckCheck}
              tone="success"
            />
          </div>

          <section className="mt-4 grid gap-3">
            {alerts.map((a) => (
              <article
                key={a.id}
                className="gov-card border-l-4 p-4"
                style={{
                  borderLeftColor:
                    a.severity === "HIGH"
                      ? "var(--danger)"
                      : a.severity === "MEDIUM"
                        ? "var(--warning)"
                        : "var(--success)",
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-navy text-base font-bold uppercase">{a.title}</h2>
                      <StatusChip label={`Severity: ${a.severity}`} tone={tone(a.severity)} />
                      {!a.read && <StatusChip label="Unread" tone="info" />}
                      {a.status === "Resolved" && <StatusChip label="Resolved" tone="success" />}
                    </div>
                    <p className="text-muted-foreground mt-1 text-sm">{a.description}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {a.id} • Location:{" "}
                      <span className="text-foreground font-semibold">{a.location}</span> •{" "}
                      {a.time}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={readMutation.isPending}
                      onClick={() => readMutation.mutate(a.id)}
                    >
                      Review
                    </Button>
                    {a.status === "Active" && (
                      <Button
                        size="sm"
                        className="bg-navy hover:bg-govblue"
                        onClick={() => {
                          setNotifyFor(a);
                          setMessage(`${a.title}: ${a.description} Location: ${a.location}.`);
                        }}
                      >
                        Notify
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      <Dialog open={!!notifyFor} onOpenChange={(o) => !o && setNotifyFor(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Send Alert</DialogTitle>
            <DialogDescription>
              Demonstration only — persists a DEMO DATA alert in the backend store.
            </DialogDescription>
          </DialogHeader>

          <fieldset className="space-y-2">
            <legend className="section-title mb-1">Audience</legend>
            <div className="grid grid-cols-2 gap-2">
              {AUDIENCES.map((a) => (
                <label key={a} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={audience.includes(a)}
                    onCheckedChange={() => toggle(audience, setAudience, a)}
                  />
                  {a}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="section-title mb-1">Channel</legend>
            <div className="flex flex-wrap gap-4">
              {CHANNELS.map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={channels.includes(c)}
                    onCheckedChange={() => toggle(channels, setChannels, c)}
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="alertMessage">Message</Label>
            <Textarea
              id="alertMessage"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setNotifyFor(null)}>
              Cancel
            </Button>
            <Button
              className="bg-navy hover:bg-govblue"
              disabled={createMutation.isPending || !notifyFor}
              onClick={() => {
                if (!notifyFor) return;
                createMutation.mutate({
                  title: `Field Dispatch: ${notifyFor.title}`,
                  description: message.trim() || notifyFor.description,
                  severity: notifyFor.severity,
                  location: notifyFor.location,
                  audience,
                  channels,
                });
              }}
            >
              {createMutation.isPending ? "Sending..." : "SEND DEMO ALERT"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
