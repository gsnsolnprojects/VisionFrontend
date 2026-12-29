import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams, matchPath } from "react-router-dom";
import { Award, BookOpen, ChevronDown, CreditCard, FileBarChart, FlaskConical, FolderOpen, GraduationCap, Images, LayoutDashboard, Menu, PenLine, Settings, Sparkles, Users, type LucideIcon } from "lucide-react";
import { listProjects } from "@/lib/api/account";
import { useProfile } from "@/hooks/useProfile";
import { useIsMobile } from "@/hooks/use-mobile";
import { useHasStudents } from "@/hooks/useHasStudents";
import { useSidebar } from "./sidebar-context";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { guidedMissionForSample } from "@/components/dashboard/IndustryPicker";
import { BEGINNER_STEPS } from "@/components/beginner/steps";
import { ADVANCED, BEGINNER, getLevels, levelName, missionLabel, MODERATE, type LevelProgress } from "@/lib/api/levels";
import { getSamples, type SampleDataset } from "@/lib/api/samples";
import { BILLING_ROUTE } from "@/contexts/plan-access-context";
import { SETTINGS_BASE, settingsSectionAt, settingsSectionsFor } from "@/components/settings/settingsSections";
import { cn } from "@/lib/utils";
import { PlanUsageCard } from "./PlanUsageCard";

/**
 * Sidebar for Playground workspaces: the overview, Beginner (the samples the student has started),
 * Moderate (their practice) and Advanced (their projects), resources and the plan card. Each one opens
 * to its steps, which lead to it. Settings opens to its sections. Other workspaces keep AppSidebar's menu. With `preview`
 * (a company that hasn't chosen a plan yet): only Overview, Learning centre, Plan & billing and
 * Settings, and the plan card asks them to choose Playground.
 */

interface Project {
  id: string;
  name: string;
}

interface Item {
  label: string;
  Icon: LucideIcon;
  active: boolean;
  onClick?: () => void;
  soon?: boolean;
}

interface Group {
  key: string;
  level: number;
  name: string;
  active: boolean;
  items: Item[];
}

const sameProject = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const lastProjectKey = (userId?: string) => `visionm_playground_last_project_${userId ?? "anon"}`;

export const PlaygroundSidebar: React.FC<{ onNavigate?: () => void; preview?: boolean }> = ({ onNavigate, preview = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { profile, user, company } = useProfile();
  const { isOpen, toggleSidebar } = useSidebar();
  const isMobile = useIsMobile();
  const hasStudents = useHasStudents();
  const [projects, setProjects] = useState<Project[]>([]);
  const [levels, setLevels] = useState<LevelProgress[]>([]);
  const [samples, setSamples] = useState<SampleDataset[]>([]);
  /** The open level and the open sample or project in it; opening another closes them */
  const [openLevel, setOpenLevel] = useState<number | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);

  const routeProjectId = matchPath("/dataset/:id", location.pathname)?.params.id ?? null;
  const routeSampleId =
    matchPath("/beginner/:sampleId", location.pathname)?.params.sampleId ?? null;
  const stepParam = searchParams.get("step");

  useEffect(() => {
    if (!profile?.company_id) return;
    listProjects()
      .then((data) => setProjects((data as Project[]) ?? []))
      .catch(() => setProjects([]));
  }, [profile?.company_id, location.pathname]);

  useEffect(() => {
    if (preview) return;
    getLevels()
      .then(({ levels: list }) => setLevels(list))
      .catch(() => undefined);
    getSamples()
      .then(({ datasets }) => setSamples(datasets))
      .catch(() => undefined);
  }, [preview, location.pathname]);

  // Remember the project being worked on
  useEffect(() => {
    if (!routeProjectId) return;
    try {
      localStorage.setItem(lastProjectKey(user?.id), routeProjectId);
    } catch {
      // a convenience only
    }
  }, [routeProjectId, user?.id]);

  const go = (path: string) => {
    navigate(path);
    onNavigate?.();
  };

  const onOverview = location.pathname === "/dashboard" && !searchParams.get("view");

  const open = (step: string, label: string, Icon: LucideIcon, path: string, current: string | null): Item => ({
    label,
    Icon,
    active: current === step,
    onClick: () => go(path),
  });

  /** The steps of a sample in Beginner; `current` is the one open now */
  const beginnerItems = (id: string, current: string | null): Item[] =>
    BEGINNER_STEPS.map((s) => open(s.id, s.label, s.Icon, `/beginner/${id}?step=${s.id}`, current));

  /** The steps of a project, or of a practice space, which starts with the warm-up */
  const projectItems = (id: string, current: string | null, warmUp: boolean): Item[] => [
    ...(warmUp ? [open("practice", "Warm-up", PenLine, `/dataset/${id}?step=practice`, current)] : []),
    open("label", "Dataset & labels", Images, `/dataset/${id}`, current),
    open("train", "Train a model", GraduationCap, `/dataset/${id}?step=train`, current),
    open("test", "Test & evaluate", FlaskConical, `/dataset/${id}?step=test`, current),
    open("report", "Reports", FileBarChart, `/dataset/${id}?step=report`, current),
  ];

  const groups: Group[] = useMemo(() => {
    if (preview) return [];
    // Beginner belongs to a GSN sample. The one open now shows even before its progress has come back.
    const beginner = new Map<string, string>();
    for (const row of levels) {
      if (row.level !== BEGINNER || !row.sample) continue;
      const sample = samples.find((d) => sameProject(d.project, row.sample ?? ""));
      if (sample) beginner.set(sample.id, row.mission);
    }
    const openSample = routeSampleId ? samples.find((d) => d.id === routeSampleId) : null;
    if (openSample && !beginner.has(openSample.id)) {
      beginner.set(openSample.id, guidedMissionForSample(openSample.project)?.mission.title ?? openSample.name);
    }
    const moderate = levels.filter((l) => l.level === MODERATE && l.projectExists && l.projectId);
    const inModerate = new Set(moderate.map((l) => l.projectId));
    return [
      ...[...beginner.entries()].map(([id, mission]) => ({
        key: `beginner-${id}`,
        level: BEGINNER,
        name: mission,
        active: routeSampleId === id,
        items: beginnerItems(id, routeSampleId === id ? stepParam ?? BEGINNER_STEPS[0].id : null),
      })),
      ...moderate.map((l) => ({
        key: `project-${l.projectId}`,
        level: MODERATE,
        name: missionLabel(l.mission),
        active: routeProjectId === l.projectId,
        // Work from before practice spaces is one of their projects, without a warm-up
        items: projectItems(l.projectId!, routeProjectId === l.projectId ? stepParam ?? "label" : null, !projects.some((p) => p.id === l.projectId)),
      })),
      ...projects
        .filter((p) => !inModerate.has(p.id))
        .map((p) => ({
          key: `project-${p.id}`,
          level: ADVANCED,
          name: p.name,
          active: routeProjectId === p.id,
          items: projectItems(p.id, routeProjectId === p.id ? stepParam ?? "label" : null, false),
        })),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, levels, samples, projects, routeSampleId, routeProjectId, stepParam]);

  // The level or project on screen stays open as the student moves around in it
  const activeGroup = groups.find((g) => g.active) ?? null;
  const activeKey = activeGroup?.key ?? null;
  const activeLevel = activeGroup?.level ?? null;
  useEffect(() => {
    if (!activeKey) return;
    setOpenKey(activeKey);
    setOpenLevel(activeLevel);
  }, [activeKey, activeLevel]);

  const overview: Item = { label: "Overview", Icon: LayoutDashboard, active: onOverview, onClick: () => go("/dashboard") };
  const students: Item = { label: "My Students", Icon: Users, active: location.pathname.startsWith("/students"), onClick: () => go("/students") };
  const resources: Item[] = [
    ...(preview
      ? []
      : [
          {
            label: "Achievements",
            Icon: Award,
            active: location.pathname === "/achievements",
            onClick: () => go("/achievements"),
          },
        ]),
    {
      label: "Learning centre",
      Icon: BookOpen,
      active: location.pathname === "/learn" || location.pathname.startsWith("/learn/"),
      onClick: () => go("/learn"),
    },
    {
      label: preview ? "Plan & billing" : "Plan & usage",
      Icon: CreditCard,
      active: location.pathname.startsWith("/dashboard/settings/billing"),
      onClick: () => go("/dashboard/settings/billing"),
    },
  ];

  // Plan & billing has its own place in the menu above, so it isn't repeated here
  const inSettings = location.pathname.startsWith(SETTINGS_BASE) && !location.pathname.startsWith(BILLING_ROUTE);
  const sections = settingsSectionsFor(company);
  const settings: Item[] = sections
    .filter((s) => s.path !== BILLING_ROUTE)
    .map((s) => ({
      label: s.label,
      Icon: s.Icon,
      active: inSettings && settingsSectionAt(sections, location.pathname).path === s.path,
      onClick: () => go(s.path),
    }));
  useEffect(() => {
    if (inSettings) setSettingsOpen(true);
  }, [inSettings]);

  const renderItem = (item: Item) => {
    const button = (
      <button
        key={item.label}
        type="button"
        onClick={item.onClick}
        disabled={item.soon}
        aria-current={item.active ? "page" : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg text-sm transition-colors",
          isOpen ? "px-3 py-2.5" : "h-10 justify-center",
          item.active
            ? "border-l-2 border-l-primary bg-primary/15 font-medium text-foreground dark:bg-primary/20"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
          item.soon && "cursor-not-allowed opacity-60 hover:bg-transparent hover:text-muted-foreground"
        )}
      >
        <item.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {isOpen && <span className="flex-1 text-left">{item.label}</span>}
        {isOpen && item.soon && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide">Soon</span>
        )}
      </button>
    );
    if (isOpen) return button;
    return (
      <Tooltip key={item.label} delayDuration={0}>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="right">
          {item.label}
          {item.soon && " (soon)"}
        </TooltipContent>
      </Tooltip>
    );
  };

  const renderGroup = (group: Group) => {
    const open = openKey === group.key;
    return (
      <div key={group.key}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpenKey(open ? null : group.key)}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-muted hover:text-foreground",
            group.active ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          <span className="min-w-0 flex-1 break-words">{group.name}</span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
        {open && <div className="ml-3 mt-1 space-y-1 border-l pl-2">{group.items.map(renderItem)}</div>}
      </div>
    );
  };

  /** A menu entry that opens to more under it; in the collapsed sidebar it opens the sidebar first */
  const renderFolder = (
    label: string,
    Icon: LucideIcon,
    { expanded, active, onExpand, children }: { expanded: boolean; active: boolean; onExpand: (open: boolean) => void; children: React.ReactNode }
  ) => {
    const open = isOpen && expanded;
    const button = (
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (!isOpen) toggleSidebar();
          onExpand(!open);
        }}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg text-sm transition-colors hover:bg-muted hover:text-foreground",
          isOpen ? "px-3 py-2.5" : "h-10 justify-center",
          active ? "font-medium text-foreground" : "text-muted-foreground"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {isOpen && (
          <>
            <span className="flex-1 text-left">{label}</span>
            <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} aria-hidden="true" />
          </>
        )}
      </button>
    );
    return (
      <div key={label}>
        {isOpen ? (
          button
        ) : (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent side="right">{label}</TooltipContent>
          </Tooltip>
        )}
        {open && <div className="ml-5 mt-1 space-y-1 border-l pl-2">{children}</div>}
      </div>
    );
  };

  const renderLevel = (level: number, Icon: LucideIcon) => {
    const inLevel = groups.filter((g) => g.level === level);
    if (!inLevel.length) return null;
    return renderFolder(levelName(level), Icon, {
      expanded: openLevel === level,
      active: inLevel.some((g) => g.active),
      onExpand: (open) => setOpenLevel(open ? level : null),
      children: inLevel.map(renderGroup),
    });
  };

  return (
    <aside
      className={cn(
        "h-full border-r bg-muted/25 transition-all duration-300 ease-in-out",
        isMobile ? "overflow-y-auto" : "min-h-[calc(100vh-4rem)]",
        isOpen ? "w-64" : "w-16"
      )}
    >
      <TooltipProvider>
        <nav className={cn("flex flex-col", isMobile ? "min-h-full" : "h-full", isOpen ? "p-4" : "p-3")} aria-label="Playground">
          {/* Product name (the header shows GSN's logo) and the collapse button */}
          <div className={cn("mb-5 flex shrink-0 items-start", isOpen ? "justify-between gap-2" : "justify-center")}>
            {isOpen && (
              <div className="px-1">
                <p className="text-xl font-bold tracking-tight text-foreground">Vision-M</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ring">Playground edition</p>
              </div>
            )}
            {!isMobile && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={toggleSidebar}
                aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
                aria-expanded={isOpen}
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
          </div>

          <div className="shrink-0 space-y-6">
            <div className="space-y-1">
              {isOpen && (
                <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
              )}
              {renderItem(overview)}
              {hasStudents && renderItem(students)}
              {renderLevel(BEGINNER, Sparkles)}
              {renderLevel(MODERATE, PenLine)}
              {renderLevel(ADVANCED, FolderOpen)}
            </div>

            <div className="space-y-1">
              {isOpen && (
                <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Resources</p>
              )}
              {resources.map(renderItem)}
              {renderFolder("Settings", Settings, {
                expanded: settingsOpen,
                active: inSettings,
                onExpand: setSettingsOpen,
                children: settings.map(renderItem),
              })}
            </div>
          </div>

          {/* Stays in view at the bottom of the screen while the page scrolls. It can only move within the
              space left under the menu, so a long menu pushes it down instead of being covered by it. */}
          {isOpen && (
            <div className="flex flex-1 flex-col justify-end">
              {preview ? (
                <div className="sticky bottom-4 mt-4 rounded-xl border bg-card p-4">
                  <p className="text-sm font-semibold text-foreground">Unlock the Playground</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    ₹999 <span className="text-xs font-normal text-muted-foreground">/ month</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground">+ applicable taxes</p>
                  <button
                    type="button"
                    onClick={() => go("/dashboard/settings/billing")}
                    className="mt-3 text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Choose Playground →
                  </button>
                </div>
              ) : (
                <PlanUsageCard className="sticky bottom-4 mt-4" onOpenPlan={() => go("/dashboard/settings/billing")} />
              )}
            </div>
          )}
        </nav>
      </TooltipProvider>
    </aside>
  );
};
