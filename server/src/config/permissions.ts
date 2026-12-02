export type UserRole = "admin" | "district_vet" | "lab_officer" | "read_only";

export type Permission =
  | "dashboard:read"
  | "surveillance:read"
  | "cases:read"
  | "cases:write"
  | "samples:read"
  | "samples:write"
  | "vaccination:read"
  | "vaccination:write"
  | "outbreaks:read"
  | "outbreaks:write"
  | "alerts:read"
  | "alerts:write"
  | "drugs:read"
  | "drugs:write"
  | "reports:read"
  | "reports:write";

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  admin: [
    "dashboard:read",
    "surveillance:read",
    "cases:read",
    "cases:write",
    "samples:read",
    "samples:write",
    "vaccination:read",
    "vaccination:write",
    "outbreaks:read",
    "outbreaks:write",
    "alerts:read",
    "alerts:write",
    "drugs:read",
    "drugs:write",
    "reports:read",
    "reports:write",
  ],
  district_vet: [
    "dashboard:read",
    "surveillance:read",
    "cases:read",
    "cases:write",
    "samples:read",
    "vaccination:read",
    "vaccination:write",
    "outbreaks:read",
    "alerts:read",
    "alerts:write",
    "drugs:read",
    "reports:read",
    "reports:write",
  ],
  lab_officer: [
    "dashboard:read",
    "cases:read",
    "samples:read",
    "samples:write",
    "alerts:read",
    "reports:read",
  ],
  read_only: [
    "dashboard:read",
    "surveillance:read",
    "cases:read",
    "samples:read",
    "vaccination:read",
    "outbreaks:read",
    "alerts:read",
    "drugs:read",
    "reports:read",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function isDistrictScopedRole(role: UserRole): boolean {
  return role === "district_vet";
}
