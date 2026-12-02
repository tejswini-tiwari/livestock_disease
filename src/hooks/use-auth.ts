import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, fetchCurrentUserApi, type AuthUser, type UserRole } from "@/lib/api";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

export function formatRoleLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "State Administrator";
    case "district_vet":
      return "District Vet Officer";
    case "lab_officer":
      return "Lab Officer";
    case "read_only":
      return "Read-Only Analyst";
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const isBrowser = typeof window !== "undefined";

  const query = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,
    enabled: isBrowser,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      try {
        const res = await fetchCurrentUserApi();
        return res.user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return null;
        }
        throw err;
      }
    },
  });

  const user = query.data ?? null;

  return {
    user,
    isLoading: !isBrowser || query.isLoading,
    isAuthenticated: Boolean(user),
    refetch: query.refetch,
    setUser: (next: AuthUser | null) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, next);
    },
    hasPermission: (permission: string) =>
      Boolean(user?.permissions.includes(permission)),
  };
}
