import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  KeyRound,
  Loader2,
  ShieldCheck,
  Terminal,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, requestOtpApi, verifyOtpApi } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Administrator Login | JeevSarthi Portal" },
      {
        name: "description",
        content:
          "Department ID and OTP login for the JeevSarthi livestock health and disease monitoring portal.",
      },
      { property: "og:title", content: "Administrator Login | JeevSarthi Portal" },
      {
        property: "og:description",
        content:
          "Secure OTP login for the JeevSarthi livestock disease surveillance portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

const DEMO_ACCOUNTS = [
  { id: "VET001", role: "Admin", district: "Indore" },
  { id: "VET002", role: "District Vet", district: "Bhopal" },
  { id: "LAB001", role: "Lab Officer", district: "Ujjain" },
  { id: "VIEW001", role: "Read Only", district: "Dewas" },
] as const;

function LoginPage() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading, setUser } = useAuth();

  const [step, setStep] = useState<"request" | "verify">("request");
  const [departmentId, setDepartmentId] = useState("VET001");
  const [otp, setOtp] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      navigate({ to: "/admin/dashboard" });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleRequestOtp(e?: FormEvent) {
    e?.preventDefault();
    const trimmed = departmentId.trim().toUpperCase();
    if (trimmed.length < 2) {
      setErrorMsg("Please enter a valid Department ID (e.g. VET001).");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await requestOtpApi(trimmed);
      setDepartmentId(res.departmentId);
      setOtp("");
      setCooldown(res.resendCooldownSeconds);
      setStep("verify");
      toast.success(
        `OTP generated for ${res.departmentId}. Check backend terminal in development mode.`,
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
        if (err.retryAfterSeconds && err.retryAfterSeconds > 0) {
          setCooldown(err.retryAfterSeconds);
        }
      } else {
        setErrorMsg("Unable to reach authentication server. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setErrorMsg("Please enter the complete 6-digit OTP.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await verifyOtpApi({
        departmentId: departmentId.trim().toUpperCase(),
        otp,
        rememberDevice,
      });
      setUser(res.user);
      toast.success(`Welcome, ${res.user.name}`);
      navigate({ to: "/admin/dashboard" });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("OTP verification failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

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
            monitoring for Madhya Pradesh.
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
          <h2 className="text-xl font-bold">
            {step === "request" ? "Department OTP Login" : "Verify 6-Digit OTP"}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {step === "request"
              ? "Access is restricted to authorised department users."
              : `Enter the one-time password issued for ${departmentId}.`}
          </p>

          {errorMsg && (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}

          {step === "request" ? (
            <form className="mt-6 space-y-4" onSubmit={handleRequestOtp}>
              <div className="space-y-1.5">
                <Label htmlFor="departmentId">Department ID</Label>
                <div className="relative">
                  <UserRound
                    className="text-muted-foreground absolute top-2.5 left-3 size-4"
                    aria-hidden="true"
                  />
                  <Input
                    id="departmentId"
                    className="pl-9 uppercase"
                    placeholder="Enter Department ID (e.g. VET001)"
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={rememberDevice}
                  onCheckedChange={(checked) => setRememberDevice(Boolean(checked))}
                />
                <Label htmlFor="remember" className="text-sm font-normal">
                  Remember this device
                </Label>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="bg-navy hover:bg-govblue w-full font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Requesting OTP...
                  </>
                ) : (
                  <>
                    <KeyRound className="size-4" />
                    REQUEST OTP
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleVerifyOtp}>
              <div className="border-border bg-surface flex items-start gap-2.5 rounded-sm border p-3 text-xs">
                <Terminal className="text-govblue mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="text-muted-foreground">
                  In development mode, the 6-digit OTP for{" "}
                  <span className="text-navy font-semibold">{departmentId}</span> is printed in
                  the backend server terminal and expires in 5 minutes.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="otp-input">6-Digit OTP</Label>
                <div className="flex justify-center pt-1">
                  <InputOTP
                    id="otp-input"
                    maxLength={6}
                    value={otp}
                    onChange={(val) => setOtp(val.replace(/\D/g, ""))}
                    disabled={submitting}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                    </InputOTPGroup>
                    <InputOTPSeparator />
                    <InputOTPGroup>
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting || otp.length !== 6}
                className="bg-navy hover:bg-govblue w-full font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Verifying OTP...
                  </>
                ) : (
                  "VERIFY & LOGIN"
                )}
              </Button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep("request");
                    setOtp("");
                    setErrorMsg(null);
                  }}
                  className="text-govblue inline-flex items-center gap-1 font-semibold hover:underline"
                >
                  <ArrowLeft className="size-3.5" />
                  Change Department ID
                </button>

                <button
                  type="button"
                  disabled={cooldown > 0 || submitting}
                  onClick={() => handleRequestOtp()}
                  className="text-navy font-semibold hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          <div className="border-border mt-6 border-t pt-4">
            <p className="text-navy text-sm font-semibold">Demo Department Accounts (DEMO DATA)</p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Select a demo Department ID to request an OTP in the backend terminal:
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setDepartmentId(acc.id);
                    setStep("request");
                    setOtp("");
                    setErrorMsg(null);
                  }}
                  className="border-border bg-surface hover:bg-info-soft rounded-sm border px-2.5 py-1.5 text-left text-xs transition-colors"
                >
                  <span className="text-navy block font-bold">{acc.id}</span>
                  <span className="text-muted-foreground block">
                    {acc.role} • {acc.district}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
