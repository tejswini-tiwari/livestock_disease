import type { NextFunction, Request, Response } from "express";
import { config } from "../config/env.js";
import { toPublicUser, type PublicUserProfile } from "../services/authService.js";
import { AppError } from "../services/otpService.js";
import { getSessionByToken } from "../services/sessionService.js";
import { store } from "../services/store.js";

declare global {
  namespace Express {
    interface Request {
      user?: PublicUserProfile;
      sessionToken?: string;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[config.cookieName] as string | undefined;
  const session = getSessionByToken(token);

  if (!session) {
    next(
      new AppError(
        401,
        "UNAUTHORIZED",
        "Authentication required. Please log in with your Department ID and OTP.",
      ),
    );
    return;
  }

  const userRecord = store.users.get(session.departmentId.toUpperCase());
  if (!userRecord) {
    next(new AppError(401, "UNAUTHORIZED", "User session is no longer valid."));
    return;
  }

  req.user = toPublicUser(userRecord);
  req.sessionToken = token;
  next();
}
