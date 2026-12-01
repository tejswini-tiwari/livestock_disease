import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileBarChart, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { AdminLayout, PageHeader, PrototypeNote } from "@/components/gov/AdminLayout";
import { StatusChip, statusTone } from "@/components/gov/StatusChip";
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
import { ANIMALS, REPORT_TYPES } from "@/data/mock";
import { useAuth } from "@/hooks/use-auth";
import { createReportApi, fetchOverviewApi, fetchReportsApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Analytics | JeevSarthi" },
      {
        name: "description",
        content:
          "Generate livestock disease surveillance, vaccination and drug compliance reports for review.",
      },
      { property: "og:title", content: "Reports & Analytics | JeevSarthi" },
      {
        property: "og:description",
        content: "Report builder and recent report register for the JeevSarthi prototype portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Reports,
});

function Reports() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [type, setType] = useState(REPORT_TYPES[0] as string);
  const [from, setFrom] = useState("2026-09-01");
  const [to, setTo] = useState("2026-09-30");
  const [district, setDistrict] = useState("all");
  const [disease, setDisease] = useState("all");
  const [animal, setAnimal] = useState("all");
  const [preview, setPreview] = useState<null | {
    type: string;
    from: string;
    to: string;
    district: string;
    disease: string;
    animal: string;
  }>(null);

  const { data: reportsData, isLoading } = useQuery({
    queryKey: ["dashboard", "reports"],
    enabled: typeof window !== "undefined" && isAuthenticated,
    queryFn: fetchReportsApi,
  });

  const { data: overviewData } = useQuery({
    queryKey: ["dashboard", "overview"],
    enabled: typeof window !== "undefined" && isAuthenticated,
    queryFn: () => fetchOverviewApi(false),
  });

  const generateMutation = useMutation({
    mutationFn: createReportApi,
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "reports"] });
      setPreview(vars);
      toast.success("Report generated and saved.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Permission denied.");
    },
  });

  const districts = overviewData?.districts ?? [];
  const diseases = overviewData?.diseases ?? [];
  const reports = reportsData?.reports ?? [];
  const metrics = reportsData?.summaryMetrics;

  return (
    <AdminLayout>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Generate surveillance and livestock health reports."
        right={<PrototypeNote />}
      />

      <section className="gov-card p-5">
        <div className="flex items-center gap-2">
          <FileBarChart className="text-govblue size-4" aria-hidden="true" />
          <h2 className="section-title">Report Builder</h2>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Picker
            id="r-type"
            label="Report Type"
            value={type}
            onChange={setType}
            options={REPORT_TYPES.map((t) => ({ value: t, label: t }))}
          />
          <div className="space-y-1.5">
            <Label htmlFor="r-from">From</Label>
            <Input
              id="r-from"
              type="date"
              className="bg-white"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="r-to">To</Label>
            <Input
              id="r-to"
              type="date"
              className="bg-white"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          <Picker
            id="r-district"
            label="District"
            value={district}
            onChange={setDistrict}
            options={[
              { value: "all", label: "All Permitted Districts" },
              ...districts.map((d) => ({ value: d.name, label: d.name })),
            ]}
          />
          <Picker
            id="r-disease"
            label="Disease"
            value={disease}
            onChange={setDisease}
            options={[
              { value: "all", label: "All Diseases" },
              ...diseases.map((d) => ({ value: d.code, label: `${d.code} — ${d.name}` })),
            ]}
          />
          <Picker
            id="r-animal"
            label="Animal"
            value={animal}
            onChange={setAnimal}
            options={[
              { value: "all", label: "All Animals" },
              ...ANIMALS.map((a) => ({ value: a, label: a })),
            ]}
          />
        </div>

        <Button
          className="bg-navy hover:bg-govblue mt-4"
          disabled={generateMutation.isPending}
          onClick={() =>
            generateMutation.mutate({
              type,
              from,
              to,
              district,
              disease,
              animal,
            })
          }
        >
          {generateMutation.isPending ? "GENERATING..." : "GENERATE REPORT"}
        </Button>
      </section>

      {preview && metrics && (
        <section className="gov-card mt-4 p-6">
          <div className="border-border flex flex-wrap items-start justify-between gap-3 border-b pb-4">
            <div className="flex items-start gap-3">
              <FileText className="text-govblue mt-1 size-6" aria-hidden="true" />
              <div>
                <h2 className="text-navy text-xl font-bold">{preview.type} — Report Preview</h2>
                <p className="text-muted-foreground text-sm">
                  Period: {preview.from} to {preview.to} • District:{" "}
                  {preview.district === "all" ? "All Districts" : preview.district} • Disease:{" "}
                  {preview.disease === "all" ? "All Diseases" : preview.disease} • Animal:{" "}
                  {preview.animal === "all" ? "All Animals" : preview.animal}
                </p>
              </div>
            </div>
            <StatusChip label="Ready" tone="success" />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { k: "Records Analysed", v: String(metrics.reportsAnalysed) },
              { k: "Active Cases", v: String(metrics.confirmedCases) },
              { k: "High-Risk Districts", v: String(metrics.highRiskDistricts) },
              { k: "Vaccination Coverage", v: metrics.vaccinationCoverage },
            ].map((s) => (
              <div key={s.k} className="border-border bg-surface rounded-sm border p-3">
                <p className="text-muted-foreground text-xs tracking-wider uppercase">{s.k}</p>
                <p className="text-navy mt-1 text-2xl font-bold">{s.v}</p>
              </div>
            ))}
          </div>

          <h3 className="section-title mt-6">Summary</h3>
          <p className="mt-2 text-sm">
            During the selected period across Madhya Pradesh, Lumpy Skin Disease and Foot and Mouth
            Disease surveillance remained focused in the Malwa and Bhopal dairy belts (Indore,
            Ujjain, Dewas, Bhopal). District vaccination coverage and drug withdrawal compliance are
            derived directly from the seeded DEMO DATA records.
          </p>
          <p className="text-muted-foreground mt-4 text-xs">
            DEMO DATA • Prototype interface. This preview is not an official government report.
          </p>
        </section>
      )}

      <section className="gov-card mt-4 overflow-hidden">
        <div className="border-border border-b px-4 py-3">
          <h2 className="section-title">Recent Reports</h2>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center gap-3 p-10">
            <Loader2 className="text-govblue size-5 animate-spin" />
            <span className="text-muted-foreground text-sm">Loading reports...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow className="bg-surface">
                  <TableHead>Report Name</TableHead>
                  <TableHead>Generated On</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r, i) => (
                  <TableRow key={r.id} className={cn(i % 2 === 1 && "bg-surface/60")}>
                    <TableCell className="font-semibold">{r.name}</TableCell>
                    <TableCell className="whitespace-nowrap">{r.generated}</TableCell>
                    <TableCell>{r.type}</TableCell>
                    <TableCell>
                      <StatusChip label={r.status} tone={statusTone(r.status)} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setPreview({
                            type: r.type,
                            from,
                            to,
                            district: r.district === "All Districts" ? "all" : r.district,
                            disease,
                            animal,
                          })
                        }
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </AdminLayout>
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
