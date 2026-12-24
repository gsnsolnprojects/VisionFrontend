import { Activity, Building2, CreditCard, KeyRound, Keyboard, Palette, Smartphone, User, type LucideIcon } from "lucide-react";

/** The sections of Settings, for its own menu (SettingsPage) and the Playground sidebar */
export interface SettingsSectionDef {
  path: string;
  label: string;
  Icon: LucideIcon;
  group: "You" | "Organisation";
  gsnOnly?: boolean;
}

export const SETTINGS_BASE = "/dashboard/settings";

const SECTIONS: SettingsSectionDef[] = [
  { path: SETTINGS_BASE, label: "My profile", Icon: User, group: "You" },
  { path: `${SETTINGS_BASE}/password`, label: "Password", Icon: KeyRound, group: "You" },
  { path: `${SETTINGS_BASE}/appearance`, label: "Appearance", Icon: Palette, group: "You" },
  { path: `${SETTINGS_BASE}/shortcuts`, label: "Shortcut keys", Icon: Keyboard, group: "You", gsnOnly: true },
  { path: `${SETTINGS_BASE}/company`, label: "Organisation", Icon: Building2, group: "Organisation" },
  { path: `${SETTINGS_BASE}/billing`, label: "Plan & billing", Icon: CreditCard, group: "Organisation" },
  { path: `${SETTINGS_BASE}/usage`, label: "Usage", Icon: Activity, group: "Organisation" },
  { path: `${SETTINGS_BASE}/mobile-inspect`, label: "Mobile Inspect", Icon: Smartphone, group: "Organisation", gsnOnly: true },
];

/** The sections this person can open; without an organisation only their own */
export const settingsSectionsFor = (company: { name?: string | null } | null | undefined) => {
  const isGsn = (company?.name ?? "").trim().toLowerCase() === "gsn";
  return SECTIONS.filter((s) => (!s.gsnOnly || isGsn) && (s.group === "You" || company));
};

/** The section at this address; an unknown one opens the first */
export const settingsSectionAt = (sections: SettingsSectionDef[], pathname: string) =>
  sections.find((s) => s.path === pathname.replace(/\/+$/, "")) ?? sections[0];
