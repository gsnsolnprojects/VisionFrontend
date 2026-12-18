import type { UserRole } from "@/types/roles";

const CURRENT_ROLES: Record<string, UserRole> = {
  platform_admin: "platform_admin",
  workspace_admin: "workspace_admin",
  user: "user",
  // Names from before the simple roles (Dec 2026)
  admin: "workspace_admin",
  member: "user",
  viewer: "user",
  operator: "user",
  ml_engineer: "user",
};

/** Today's role for a saved one; null when there is none (same rules as the backend's normalizeRole) */
export const normalizeRole = (role: string | null | undefined): UserRole | null =>
  (role && CURRENT_ROLES[role]) || null;

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  platform_admin: "Platform Admin",
  workspace_admin: "Admin",
  user: "User",
};

export function getRoleDisplayName(role: string | undefined | null): string {
  if (!role) return "User";
  return ROLE_DISPLAY_NAMES[normalizeRole(role) ?? ""] || role;
}

export function getRoleBadgeVariant(role: UserRole | string | null | undefined): string {
  switch (role) {
    case "platform_admin":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30";
    case "workspace_admin":
      return "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}
