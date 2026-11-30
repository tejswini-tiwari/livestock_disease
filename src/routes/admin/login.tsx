import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Lock, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Administrator Login | JeevSarthi Portal" },
      {
        name: "description",
        content:
          "Administrator login for the JeevSarthi livestock health and disease monitoring prototype portal.",
      },
      { property: "og:title", content: "Administrator Login | JeevSarthi Portal" },
      {
        property: "og:description",
        content: "Secure demo login for the JeevSarthi livestock disease surveillance portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [id, setId] = useState("DAHO-AMR-2041");
  const [password, setPassword] = useState("demo1234");

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <div className="bg-navy text-navy-foreground text-xs">
        <div className="mx-auto max-w-6xl px-4 py-1.5">
          Government Digital Livestock Health Initiative
        </div>
      </div>
      <div className="tricolour-rule" />

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-12 lg:grid-cols-2">
        <section>
          <span className="bg-navy inline-flex size-14 items-center justify-center rounded-md">
            <ShieldCheck className="text-saffron size-8" aria-hidden="true" />
          </span>
          <div className="tricolour-rule mt-4 max-w-40" />
          <h1 className="text-navy mt-5 text-4xl font-bold">JeevSarthi</h1>
          <p className="text-govblue mt-2 text-lg font-semibold">
            Livestock Health &amp; Disease Monitoring Portal
          </p>
          <p className="text-muted-foreground mt-4 max-w-md text-sm">
            Unified disease surveillance, outbreak intelligence and veterinary compliance
            monitoring.
          </p>
          <ul className="text-foreground mt-6 grid max-w-md gap-2 text-sm">
            {[
              "State-wide disease surveillance and risk mapping",
              "Outbreak cluster detection and field response",
              "Drug withdrawal and compliance monitoring",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span className="bg-india-green mt-2 size-1.5 shrink-0 rounded-full" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="gov-card mx-auto w-full max-w-md p-6">
          <h2 className="text-xl font-bold">Administrator Login</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Access is restricted to authorised department users.
          </p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/admin/dashboard" });
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="officialId">Official ID</Label>
              <div className="relative">
                <UserRound
                  className="text-muted-foreground absolute top-2.5 left-3 size-4"
                  aria-hidden="true"
                />
                <Input
                  id="officialId"
                  className="pl-9"
                  placeholder="Enter Official ID"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock
                  className="text-muted-foreground absolute top-2.5 left-3 size-4"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  type="password"
                  className="pl-9"
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="remember" defaultChecked />
              <Label htmlFor="remember" className="text-sm font-normal">
                Remember this device
              </Label>
            </div>

            <Button type="submit" className="bg-navy hover:bg-govblue w-full font-semibold">
              LOGIN
            </Button>
          </form>

          <div className="border-border mt-6 border-t pt-4">
            <p className="text-navy text-sm font-semibold">Demo Environment</p>
            <p className="text-muted-foreground text-xs">
              This prototype uses demonstration data. Smart India Hackathon 2026 — not an official
              government service.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
