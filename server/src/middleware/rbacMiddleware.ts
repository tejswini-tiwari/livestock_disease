import type { NextFunction, Request, Response } from "express";
import {
  hasPermission,
  isDistrictScopedRole,
  type Permission,
  type UserRole,
} from "../config/permissions.js";
import type { PublicUserProfile } from "../services/authService.js";
import { AppError } from "../services/otpService.js";

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "UNAUTHORIZED", "Authentication required."));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          403,
          "FORBIDDEN",
          `Role "${req.user.role}" does not have access to this resource.`,
        ),
      );
      return;
    }

    next();
  };
}

export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "UNAUTHORIZED", "Authentication required."));
      return;
    }

    if (!hasPermission(req.user.role, permission)) {
      next(
        new AppError(
          403,
          "FORBIDDEN",
          `Role "${req.user.role}" lacks required permission "${permission}".`,
        ),
      );
      return;
    }

    next();
  };
}

export function assertDistrictAccess(
  user: PublicUserProfile,
  targetDistrict: string,
): void {
  if (!isDistrictScopedRole(user.role)) return;
  if (
    targetDistrict &&
    targetDistrict.toLowerCase() !== "all" &&
    targetDistrict.toLowerCase() !== user.district.toLowerCase()
  ) {
    throw new AppError(
      403,
      "FORBIDDEN_DISTRICT",
      `Access denied: District Veterinary Officer (${user.district}) cannot access or modify records in ${targetDistrict}.`,
    );
  }
}
