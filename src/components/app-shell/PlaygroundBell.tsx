import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, Clock, CloudOff, Loader2, UserPlus, XCircle } from "lucide-react";
import { arrivedAt } from "@/lib/notificationTime";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { getLevels, missionLabel, type LevelProgress } from "@/lib/api/levels";
import { getBadges, onBadgesLoaded, onProgressSaved, type EarnedBadge } from "@/lib/api/badges";
import { BadgeMedal, TIER_LABEL, badgeInfo } from "@/components/playground/badges";

/**
 * The bell for Playground students: the state of their latest training run (waiting for a GPU,
 * training, done or failed), so they don't have to keep the Train page open. When the run starts or
 * ends while they're in the app, a message pops up too. Badges they earned are listed here as well,
 * after the award card has gone. A workspace admin also finds join requests here. Training is
 * checked every minute; what they've already seen is remembered in this browser.
 */

const POLL_MS = 60 * 1000;
const seenKey = (userId?: string) => `visionm_training_notice_${userId ?? "anon"}`;

type Remembered = { jobId: string; status: string; read: boolean };

const readRemembered = (userId?: string): Remembered | null => {
  try {
    const raw = localStorage.getItem(seenKey(userId));
    return raw ? (JSON.parse(raw) as Remembered) : null;
  } catch {
    return null;
  }
};

const remember = (userId: string | undefined, value: Remembered) => {
  try {
    localStorage.setItem(seenKey(userId), JSON.stringify(value));
  } catch {
    // a convenience only
  }
};

/** The latest badges listed here; the achievements page has them all */
const BADGES_SHOWN = 5;
const badgesReadKey = (userId?: string) => `visionm_badges_read_${userId ?? "anon"}`;

/** When a badge was earned, or last went up a tier */
const badgeTime = (b: EarnedBadge) => b.upgradedAt ?? b.earnedAt;
const badgeMs = (b: EarnedBadge) => new Date(badgeTime(b)).getTime() || 0;

/** Badges up to this time have been read; null the first time in this browser */
const readBadgesRead = (userId?: string): number | null => {
  try {
    const raw = localStorage.getItem(badgesReadKey(userId));
    return raw === null ? null : Number(raw) || 0;
  } catch {
    return null;
  }
};

const rememberBadgesRead = (userId: string | undefined, time: number) => {
  try {
    localStorage.setItem(badgesReadKey(userId), String(time));
  } catch {
    // a convenience only
  }
};

const badgeTitle = (b: EarnedBadge) => {
  const info = badgeInfo(b.id);
  if (info?.milestone) return `Level complete: ${info.name}`;
  if (b.tier && b.upgradedFrom) return `${info?.name} upgraded to ${TIER_LABEL[b.tier]}`;
  return `${b.tier ? `${TIER_LABEL[b.tier]} badge` : "Badge"} earned: ${info?.name}`;
};

/** The student's latest training run, from their levels */
const latestRun = (levels: LevelProgress[]) =>
  levels
    .filter((l) => l.trainingJobId && l.training && l.projectExists)
    .sort((a, b) => new Date(b.training?.queuedAt ?? 0).getTime() - new Date(a.training?.queuedAt ?? 0).getTime())[0] ?? null;

const waitedText = (since?: string) => {
  if (!since) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / 60000));
  if (minutes < 1) return "just now";
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

const describe = (level: LevelProgress) => {
  const t = level.training!;
  const project = missionLabel(level.mission);
  switch (t.status) {
    case "queued":
      return t.noGpuAvailable
        ? {
            Icon: CloudOff,
            tone: "text-amber-600 dark:text-amber-400",
            title: "Training is waiting for a GPU",
            text: `${project}: AWS has no GPU free right now. Waiting ${waitedText(t.queuedAt)}; we try every 2 minutes and it starts by itself.`,
          }
        : { Icon: Loader2, tone: "text-ring", title: "Training is about to start", text: `${project}: in line for a training computer.` };
    case "running":
      return { Icon: Loader2, tone: "text-ring", title: "Your model is training", text: `${project}: it keeps going while you're away.` };
    case "completed":
      return { Icon: CheckCircle2, tone: "text-success", title: "Your model is ready", text: `${project}: test it on photos it never learned from.` };
    case "cancelled":
      return { Icon: XCircle, tone: "text-muted-foreground", title: "You cancelled the training", text: `${project}: start it again whenever you're ready.` };
    default:
      return { Icon: XCircle, tone: "text-destructive", title: "Training didn't finish", text: `${project}: open it to see why and start again.` };
  }
};

/** Status changes worth a pop-up message */
const POPUP: Record<string, { title: string; description: string }> = {
  running: { title: "Training has started", description: "A GPU was found and your model is training now." },
  completed: { title: "Your model is ready", description: "Training finished. Open Test & evaluate to test it." },
  failed: { title: "Training didn't finish", description: "Open the Train step to see why." },
};

export const PlaygroundBell: React.FC<{
  joinRequestCount?: number;
  onOpenJoinRequests?: () => void;
}> = ({ joinRequestCount = 0, onOpenJoinRequests }) => {
  const navigate = useNavigate();
  const { user } = useProfile();
  const { toast } = useToast();
  const [run, setRun] = useState<LevelProgress | null>(null);
  const [unread, setUnread] = useState(false);
  const [open, setOpen] = useState(false);
  /** Newest first */
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [badgesReadUpTo, setBadgesReadUpTo] = useState(0);
  /** Where "read" stood when the list was opened, so the new ones keep their dot while it's open */
  const [dotsAfter, setDotsAfter] = useState(0);
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const check = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { levels } = await getLevels();
      const latest = latestRun(levels);
      setRun(latest);
      if (!latest?.trainingJobId || !latest.training) return;
      const status = latest.training.status;
      const before = readRemembered(user.id);
      if (before?.jobId === latest.trainingJobId && before.status === status) {
        setUnread(!before.read);
        return;
      }
      // A change since last time: a new run, or this one started or ended
      const changed = before?.jobId === latest.trainingJobId;
      if (changed && POPUP[status]) toastRef.current(POPUP[status]);
      remember(user.id, { jobId: latest.trainingJobId, status, read: false });
      setUnread(true);
    } catch {
      // try again next time
    }
  }, [user?.id]);

  useEffect(() => {
    void check();
    const timer = window.setInterval(() => void check(), POLL_MS);
    const onFocus = () => void check();
    window.addEventListener("focus", onFocus);
    // A training started or cancelled on this page: update now, not at the next minute
    const stopListening = onProgressSaved(() => void check());
    return () => {
      stopListening();
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [check]);

  // The award card looks for new badges on every page change and saved step; this hears about them too
  useEffect(() => {
    setBadges([]);
    if (!user?.id) return;
    return onBadgesLoaded((all) => {
      const list = all.filter((b) => badgeInfo(b.id)).sort((a, b) => badgeMs(b) - badgeMs(a));
      setBadges(list);
      let readUpTo = readBadgesRead(user.id);
      if (readUpTo === null) {
        // First time in this browser: the badges they already have aren't news
        readUpTo = list.length ? badgeMs(list[0]) : 0;
        rememberBadgesRead(user.id, readUpTo);
      }
      setBadgesReadUpTo(readUpTo);
    });
  }, [user?.id]);

  // Opened: what's listed has been read, also if a badge arrives while it's open
  const newestBadge = badges.length ? badgeMs(badges[0]) : 0;
  useEffect(() => {
    if (!open || newestBadge <= badgesReadUpTo) return;
    rememberBadgesRead(user?.id, newestBadge);
    setBadgesReadUpTo(newestBadge);
  }, [open, newestBadge, badgesReadUpTo, user?.id]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setDotsAfter(badgesReadUpTo);
      getBadges().catch(() => undefined);
    }
    if (next && run?.trainingJobId && run.training) {
      remember(user?.id, { jobId: run.trainingJobId, status: run.training.status, read: true });
      setUnread(false);
    }
  };

  const notice = run?.training ? describe(run) : null;
  // When this notice arrived: the run's latest change (queued, started, finished)
  const t = run?.training;
  const noticeTime = t
    ? arrivedAt(
        t.status === "completed" || t.status === "failed" || t.status === "cancelled"
          ? t.completedAt ?? t.startedAt ?? t.queuedAt
          : t.status === "running"
            ? t.startedAt ?? t.queuedAt
            : t.queuedAt
      )
    : null;
  const newBadges = badges.filter((b) => badgeMs(b) > badgesReadUpTo).length;
  const badge = (unread && notice ? 1 : 0) + joinRequestCount + newBadges;
  const openRun = () => {
    if (!run?.projectId) return;
    setOpen(false);
    navigate(`/dataset/${run.projectId}?step=${run.training?.status === "completed" ? "test" : "train"}`);
  };

  const openAchievements = () => {
    setOpen(false);
    navigate("/achievements");
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full hover:bg-muted"
          aria-label={badge ? `Notifications, ${badge} new` : "Notifications"}
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          {badge > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-semibold text-destructive-foreground">
              {badge}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <p className="border-b px-4 py-3 text-sm font-semibold text-foreground">Notifications</p>
        <div className="max-h-[min(26rem,70vh)] divide-y overflow-y-auto [scrollbar-width:thin] dark:[color-scheme:dark]">
          {notice && (
            <button type="button" onClick={openRun} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted">
              <notice.Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${notice.tone} ${notice.Icon === Loader2 ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">{notice.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{notice.text}</span>
                {noticeTime && (
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/80">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {noticeTime}
                  </span>
                )}
              </span>
            </button>
          )}
          {joinRequestCount > 0 && onOpenJoinRequests && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenJoinRequests();
              }}
              className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted"
            >
              <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-ring" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground">
                {joinRequestCount} join request{joinRequestCount === 1 ? "" : "s"}
              </span>
            </button>
          )}
          {badges.slice(0, BADGES_SHOWN).map((b) => {
            const time = arrivedAt(badgeTime(b));
            return (
              <button key={b.id} type="button" onClick={openAchievements} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted">
                <BadgeMedal badge={badgeInfo(b.id)!} tier={b.tier} size={32} className="-ml-1 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{badgeTitle(b)}</span>
                  {(b.mission || b.detail) && (
                    <span className="mt-0.5 block text-xs text-muted-foreground">{[b.mission, b.detail].filter(Boolean).join(" · ")}</span>
                  )}
                  {time && (
                    <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/80">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {time}
                    </span>
                  )}
                </span>
                {badgeMs(b) > dotsAfter && (
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ring">
                    <span className="sr-only">New</span>
                  </span>
                )}
              </button>
            );
          })}
          {!notice && joinRequestCount === 0 && badges.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">Nothing new. Training updates and badges show up here.</p>
          )}
        </div>
        {badges.length > 0 && (
          <button
            type="button"
            onClick={openAchievements}
            className="w-full border-t px-4 py-2.5 text-center text-xs font-medium text-foreground underline-offset-4 hover:underline"
          >
            View all achievements
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
};
