import { ROLE_PERMISSIONS, type Permission, type UserRole } from "../config/permissions.js";
import type { UserRecord } from "../data/seed.js";
import {
  AppError,
  createOtpForDepartment,
  verifyOtpForDepartment,
  type OtpServiceOptions,
} from "./otpService.js";
import { createSession, destroySession } from "./sessionService.js";
import { store } from "./store.js";

export interface PublicUserProfile {
  departmentId: string;
  name: string;
  role: UserRole;
  district: string;
  designation: string;
  email: string;
  permissions: readonly Permission[];
  isDemoData: true;
  dataTag: "DEMO DATA";
}

export function toPublicUser(user: UserRecord): PublicUserProfile {
  return {
    departmentId: user.departmentId,
    name: user.name,
    role: user.role,
    district: user.district,
    designation: user.designation,
    email: user.email,
    permissions: ROLE_PERMISSIONS[user.role],
    isDemoData: user.isDemoData,
    dataTag: user.dataTag,
  };
}

export function findUserByDepartmentId(rawDepartmentId: string): UserRecord {
  const normalized = rawDepartmentId.trim().toUpperCase();
  const user = store.users.get(normalized);
  if (!user) {
    throw new AppError(
      404,
      "USER_NOT_FOUND",
      `Department ID "${normalized}" is not registered in the JeevSarthi portal.`,
    );
  }
  return user;
}

export function requestDepartmentOtp(
  departmentId: string,
  options?: OtpServiceOptions,
) {
  const user = findUserByDepartmentId(departmentId);
  return createOtpForDepartment(user.departmentId, user.name, options);
}

export function verifyDepartmentOtpAndCreateSession(
  departmentId: string,
  otp: string,
  rememberDevice = false,
  options?: OtpServiceOptions,
) {
  const user = findUserByDepartmentId(departmentId);
  verifyOtpForDepartment(user.departmentId, otp, options);
  const { rawToken, maxAgeMs } = createSession(user, rememberDevice, options);

  return {
    user: toPublicUser(user),
    sessionToken: rawToken,
    maxAgeMs,
  };
}

export function logoutSession(rawToken: string | undefined): void {
  destroySession(rawToken);
}
