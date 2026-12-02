import crypto from "node:crypto";
import { config, type AppConfig } from "../config/env.js";
import { store, type OtpRecord } from "./store.js";

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: Record<string, unknown>;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function generateNumericOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(
  departmentId: string,
  otp: string,
  salt: string,
  secret: string,
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${salt}:${departmentId.toUpperCase()}:${otp}`)
    .digest("hex");
}

export function constantTimeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface OtpLogger {
  printOtp: (params: {
    departmentId: string;
    userName: string;
    otp: string;
    expiryMinutes: number;
  }) => void;
}

const defaultOtpLogger: OtpLogger = {
  printOtp: ({ departmentId, userName, otp, expiryMinutes }) => {
    // Security rule: NEVER log OTPs in production.
    if (process.env.NODE_ENV === "production") return;
    console.log(
      [
        "",
        "[OTP REQUESTED]",
        `Department ID: ${departmentId}`,
        `User: ${userName}`,
        `OTP: ${otp}`,
        `Expires in: ${expiryMinutes} minutes`,
        "",
      ].join("\n"),
    );
  },
};

export interface OtpServiceOptions {
  now?: () => number;
  appConfig?: AppConfig;
  logger?: OtpLogger;
}

export function createOtpForDepartment(
  rawDepartmentId: string,
  userName: string,
  options: OtpServiceOptions = {},
): {
  departmentId: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
} {
  const nowFn = options.now ?? Date.now;
  const appCfg = options.appConfig ?? config;
  const logger = options.logger ?? defaultOtpLogger;

  const departmentId = rawDepartmentId.trim().toUpperCase();
  const now = nowFn();
  const existing = store.otps.get(departmentId);

  if (existing && now - existing.lastSentAt < appCfg.otpResendCooldownMs) {
    const remainingMs = appCfg.otpResendCooldownMs - (now - existing.lastSentAt);
    const retryAfterSeconds = Math.ceil(remainingMs / 1000);
    throw new AppError(
      429,
      "OTP_COOLDOWN",
      `Please wait ${retryAfterSeconds} seconds before requesting a new OTP.`,
      { retryAfterSeconds },
    );
  }

  const otp = generateNumericOtp();
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashOtp(departmentId, otp, salt, appCfg.otpSecret);

  const record: OtpRecord = {
    departmentId,
    salt,
    hash,
    createdAt: now,
    expiresAt: now + appCfg.otpExpiryMs,
    lastSentAt: now,
    attempts: 0,
  };

  store.otps.set(departmentId, record);

  // Only print OTP in development mode (never in production or test noise unless dev)
  if (appCfg.nodeEnv === "development") {
    logger.printOtp({
      departmentId,
      userName,
      otp,
      expiryMinutes: Math.round(appCfg.otpExpiryMs / 60_000),
    });
  }

  return {
    departmentId,
    expiresInSeconds: Math.round(appCfg.otpExpiryMs / 1000),
    resendCooldownSeconds: Math.round(appCfg.otpResendCooldownMs / 1000),
  };
}

export function verifyOtpForDepartment(
  rawDepartmentId: string,
  rawOtp: string,
  options: OtpServiceOptions = {},
): { departmentId: string } {
  const nowFn = options.now ?? Date.now;
  const appCfg = options.appConfig ?? config;

  const departmentId = rawDepartmentId.trim().toUpperCase();
  const otp = rawOtp.trim();
  const now = nowFn();

  const record = store.otps.get(departmentId);
  if (!record) {
    throw new AppError(
      401,
      "OTP_NOT_FOUND",
      "No active OTP found for this Department ID. Please request a new OTP.",
    );
  }

  if (now > record.expiresAt) {
    store.otps.delete(departmentId);
    throw new AppError(
      401,
      "OTP_EXPIRED",
      "OTP has expired. Please request a new OTP.",
    );
  }

  if (record.attempts >= appCfg.otpMaxAttempts) {
    store.otps.delete(departmentId);
    throw new AppError(
      429,
      "OTP_MAX_ATTEMPTS",
      "Maximum OTP verification attempts exceeded. Please request a new OTP.",
      { attemptsRemaining: 0 },
    );
  }

  record.attempts += 1;

  const candidateHash = hashOtp(departmentId, otp, record.salt, appCfg.otpSecret);
  const valid = constantTimeHexEqual(candidateHash, record.hash);

  if (!valid) {
    const remaining = Math.max(0, appCfg.otpMaxAttempts - record.attempts);
    if (remaining === 0) {
      store.otps.delete(departmentId);
      throw new AppError(
        429,
        "OTP_MAX_ATTEMPTS",
        "Incorrect OTP. Maximum verification attempts exceeded; please request a new OTP.",
        { attemptsRemaining: 0 },
      );
    }
    throw new AppError(
      401,
      "INVALID_OTP",
      `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      { attemptsRemaining: remaining },
    );
  }

  // Single-use: invalidate immediately so OTP cannot be reused
  store.otps.delete(departmentId);
  return { departmentId };
}
