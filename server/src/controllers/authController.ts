import type { Request, Response } from "express";
import { config } from "../config/env.js";
import {
  logoutSession,
  requestDepartmentOtp,
  verifyDepartmentOtpAndCreateSession,
} from "../services/authService.js";

export function requestOtpController(req: Request, res: Response): void {
  const { departmentId } = req.body as { departmentId: string };
  const result = requestDepartmentOtp(departmentId);

  res.status(200).json({
    success: true,
    message: "OTP generated and dispatched to department verification channel.",
    data: result,
  });
}

export function verifyOtpController(req: Request, res: Response): void {
  const { departmentId, otp, rememberDevice } = req.body as {
    departmentId: string;
    otp: string;
    rememberDevice?: boolean;
  };

  const { user, sessionToken, maxAgeMs } =
    verifyDepartmentOtpAndCreateSession(departmentId, otp, Boolean(rememberDevice));

  res.cookie(config.cookieName, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    maxAge: maxAgeMs,
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "OTP verified. Authenticated session established.",
    data: { user },
  });
}

export function logoutController(req: Request, res: Response): void {
  const token = req.cookies?.[config.cookieName] as string | undefined;
  logoutSession(token);

  res.clearCookie(config.cookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
}

export function meController(req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
}
