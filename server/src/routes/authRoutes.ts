import { Router } from "express";
import { z } from "zod";
import { config } from "../config/env.js";
import {
  logoutController,
  meController,
  requestOtpController,
  verifyOtpController,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimitMiddleware.js";
import { validateBody } from "../middleware/validateMiddleware.js";

const requestOtpSchema = z.object({
  departmentId: z
    .string({ required_error: "Department ID is required." })
    .trim()
    .min(2, "Department ID must be at least 2 characters.")
    .max(32, "Department ID must be at most 32 characters.")
    .regex(/^[A-Za-z0-9_-]+$/, "Department ID contains invalid characters."),
});

const verifyOtpSchema = z.object({
  departmentId: z
    .string({ required_error: "Department ID is required." })
    .trim()
    .min(2, "Department ID is required.")
    .max(32),
  otp: z
    .string({ required_error: "OTP is required." })
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit numeric code."),
  rememberDevice: z.boolean().optional(),
});

const otpRequestLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many OTP requests from this IP. Please try again later.",
  skip: () => config.isTest && process.env.ENABLE_TEST_RATE_LIMIT !== "true",
});

const otpVerifyLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many OTP verification attempts from this IP. Please try again later.",
  skip: () => config.isTest && process.env.ENABLE_TEST_RATE_LIMIT !== "true",
});

export const authRouter = Router();

authRouter.post(
  "/otp/request",
  otpRequestLimiter,
  validateBody(requestOtpSchema),
  requestOtpController,
);

authRouter.post(
  "/otp/verify",
  otpVerifyLimiter,
  validateBody(verifyOtpSchema),
  verifyOtpController,
);

authRouter.post("/logout", logoutController);

authRouter.get("/me", authenticate, meController);
