import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export interface AppConfig {
  nodeEnv: string;
  isDev: boolean;
  isProd: boolean;
  isTest: boolean;
  port: number;
  corsOrigins: string[];
  otpSecret: string;
  sessionSecret: string;
  cookieName: string;
  cookieSecure: boolean;
  otpExpiryMs: number;
  otpResendCooldownMs: number;
  otpMaxAttempts: number;
  sessionTtlMs: number;
  sessionRememberTtlMs: number;
}

function parseIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const isProd = nodeEnv === "production";
  const isTest = nodeEnv === "test";
  const isDev = !isProd && !isTest;

  const corsRaw = process.env.CORS_ORIGIN ?? "http://localhost:3000,http://localhost:5173";
  const corsOrigins = corsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const otpSecret =
    process.env.OTP_SECRET ?? "dev-only-otp-secret-change-in-production-env";
  const sessionSecret =
    process.env.SESSION_SECRET ?? "dev-only-session-secret-change-in-production-env";

  const cookieSecure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === "true"
      : isProd;

  return {
    nodeEnv,
    isDev,
    isProd,
    isTest,
    port: parseIntEnv("PORT", 5000),
    corsOrigins,
    otpSecret,
    sessionSecret,
    cookieName: process.env.COOKIE_NAME ?? "jeevsarthi_sid",
    cookieSecure,
    otpExpiryMs: parseIntEnv("OTP_EXPIRY_SECONDS", 300) * 1000,
    otpResendCooldownMs: parseIntEnv("OTP_RESEND_COOLDOWN_SECONDS", 60) * 1000,
    otpMaxAttempts: parseIntEnv("OTP_MAX_ATTEMPTS", 5),
    sessionTtlMs: 8 * 60 * 60 * 1000, // 8 hours
    sessionRememberTtlMs: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

export const config = loadConfig();
