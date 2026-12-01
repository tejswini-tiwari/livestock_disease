import crypto from "node:crypto";
import { config, type AppConfig } from "../config/env.js";
import type { UserRecord } from "../data/seed.js";
import { store, type SessionRecord } from "./store.js";

export function hashSessionToken(token: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export function createSession(
  user: UserRecord,
  rememberDevice = false,
  options: { now?: () => number; appConfig?: AppConfig } = {},
): { rawToken: string; session: SessionRecord; maxAgeMs: number } {
  const nowFn = options.now ?? Date.now;
  const appCfg = options.appConfig ?? config;

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken, appCfg.sessionSecret);
  const now = nowFn();
  const maxAgeMs = rememberDevice
    ? appCfg.sessionRememberTtlMs
    : appCfg.sessionTtlMs;

  const session: SessionRecord = {
    tokenHash,
    departmentId: user.departmentId,
    role: user.role,
    district: user.district,
    createdAt: now,
    expiresAt: now + maxAgeMs,
    rememberDevice,
  };

  store.sessions.set(tokenHash, session);
  return { rawToken, session, maxAgeMs };
}

export function getSessionByToken(
  rawToken: string | undefined,
  options: { now?: () => number; appConfig?: AppConfig } = {},
): SessionRecord | null {
  if (!rawToken) return null;
  const nowFn = options.now ?? Date.now;
  const appCfg = options.appConfig ?? config;

  const tokenHash = hashSessionToken(rawToken, appCfg.sessionSecret);
  const session = store.sessions.get(tokenHash);
  if (!session) return null;

  if (nowFn() > session.expiresAt) {
    store.sessions.delete(tokenHash);
    return null;
  }

  return session;
}

export function destroySession(
  rawToken: string | undefined,
  appCfg: AppConfig = config,
): void {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken, appCfg.sessionSecret);
  store.sessions.delete(tokenHash);
}
