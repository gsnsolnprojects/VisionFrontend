import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Cpu,
  CupSoda,
  Hammer,
  Hexagon,
  Lock,
  Pill,
  Shirt,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { fadeInUpVariants } from "@/utils/animations";
import { DefectPhoto, type DefectPhotoName } from "@/components/landing/DefectPhoto";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/useProfile";
import { getSamples, type SampleDataset, type SampleModel } from "@/lib/api/samples";
import { getIndustrySettings, type IndustrySettings } from "@/lib/api/playgroundIndustries";
import { DifficultyBar } from "@/components/playground/DifficultyBar";
import type { PathProgress } from "@/lib/api/dashboard";
import { ADVANCED, BEGINNER, MODERATE, type LevelProgress } from "@/lib/api/levels";
import { cn } from "@/lib/utils";

/**
 * Top of the Playground overview: "Pick a world" hero (only before a plan is chosen), the six industry cards and the picked
 * industry's levels (Beginner and Moderate on a GSN sample, Advanced on the student's own photos, in a
 * project they name themselves). Any can be started first; the later ones only suggest Beginner to
 * someone who hasn't done it.
 * The picked industry is remembered per user in this browser and drives the drawings (same
 * drawings as the landing page, in the same order).
 */

export interface Mission {
  /** Project name for this mission */
  title: string;
  /** GSN sample dataset (its project name in the sample library) that guided and quick-try start with */
  sample?: string;
}

/**
 * guided: Beginner on GSN's sample; practice: Moderate on GSN's photos; try: GSN's trained model on your
 * photos; own: Advanced, your images
 */
export type MissionMode = "practice" | "guided" | "try" | "own";

interface Industry {
  id: string;
  name: string;
  tagline: string;
  Icon: LucideIcon;
  /** Photo with its defect marked, on the level cards */
  photo: DefectPhotoName;
  /** Plain photo on top of the industry's own card, by file name in public/landing */
  cover: DefectPhotoName;
  /** The one we suggest starting with */
  recommended?: boolean;
  /** Guided challenge on a GSN sample (the quick try uses the same project and sample) */
  guided?: { title: string; sample: string; finds: string; photoNoun: string };
  /** An example defect, for the student's own project */
  own: { example: string };
}

const INDUSTRIES: Industry[] = [
  {
    id: "electronics",
    name: "Electronics & PCB",
    tagline: "Tiny components. Big inspection questions.",
    Icon: Cpu,
    photo: "electronics",
    cover: "electronics",
    guided: {
      title: "PCB Defect Inspection",
      sample: "PCB",
      finds: "missing holes, shorts, open circuits, spurs and more",
      photoNoun: "circuit board",
    },
    own: { example: "a missing component or a solder bridge" },
  },
  {
    id: "food",
    name: "Food & Beverages",
    recommended: true,
    tagline: "Explore the details behind everyday packs.",
    Icon: CupSoda,
    photo: "bottle-caps",
    cover: "food",
    guided: {
      title: "Bottle Cap Inspection",
      sample: "Bottle Caps",
      finds: "bottles with a missing cap",
      photoNoun: "bottle",
    },
    own: { example: "a crooked label or a dented can" },
  },
  {
    id: "steel",
    name: "Steel & Metal Parts",
    tagline: "Nails, screws and other everyday metal parts.",
    Icon: Hammer,
    photo: "nails",
    cover: "automotive",
    guided: {
      title: "Nail Inspection",
      sample: "Nails",
      finds: "nails with a bad head or no head",
      photoNoun: "nail",
    },
    own: { example: "a bent nail or a damaged screw head" },
  },
  {
    id: "pharma",
    name: "Pharma Packaging",
    tagline: "Explore what makes packaging acceptable.",
    Icon: Pill,
    photo: "blister-pack",
    cover: "pharma",
    guided: {
      title: "Blister Pack Inspection",
      sample: "Blister Pack",
      finds: "empty and damaged pockets",
      photoNoun: "blister pack",
    },
    own: { example: "an empty pocket or a torn foil" },
  },
  {
    id: "plastics",
    name: "Plastics & Precision Parts",
    tagline: "Investigate shape, finish and consistency.",
    Icon: Hexagon,
    photo: "plastics",
    cover: "plastics",
    own: { example: "an incomplete moulding or a surface scratch" },
  },
  {
    id: "textiles",
    name: "Textiles",
    tagline: "Look closer at patterns, stains and fabric.",
    Icon: Shirt,
    photo: "textiles",
    cover: "textiles",
    own: { example: "a stain or a pulled thread" },
  },
];

/** The worlds in order, for the superadmin's Playground tab */
export const PLAYGROUND_INDUSTRIES = INDUSTRIES.map(({ id, name, tagline, Icon, guided }) => ({
  id,
  name,
  tagline,
  Icon,
  /** Project name of the GSN sample Beginner and Moderate use, if it has one */
  sample: guided?.sample ?? null,
}));

const sameProject = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The guided challenge that uses a GSN sample (by its project name), to start it from elsewhere */
export const guidedMissionForSample = (sampleProject: string): { industryName: string; mission: Mission } | null => {
  const industry = INDUSTRIES.find((i) => i.guided && sameProject(i.guided.sample, sampleProject));
  return industry?.guided
    ? { industryName: industry.name, mission: { title: industry.guided.title, sample: industry.guided.sample } }
    : null;
};

/** The GSN sample of the industry we suggest starting Beginner with */
export const RECOMMENDED_SAMPLE = INDUSTRIES.find((i) => i.recommended)?.guided?.sample ?? null;

const storageKey = (userId?: string) => `visionm_playground_industry_${userId ?? "anon"}`;

const readIndustry = (userId?: string): string | null => {
  try {
    return localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
};

type Samples = { datasets: SampleDataset[]; models: SampleModel[] };

export const IndustryPicker: React.FC<{
  onStartMission: (industryName: string, mission: Mission, mode: MissionMode) => void;
  /** Before a plan is chosen: start buttons become "Unlocks with Playground" and lead here */
  onChoosePlan?: () => void;
  /** Challenge-path progress; null while loading (or before a plan): no locks shown */
  path?: PathProgress | null;
  /** The student's levels; null while loading (or before a plan) */
  levels?: LevelProgress[] | null;
}> = ({ onStartMission, onChoosePlan, path = null, levels = null }) => {
  const { user } = useProfile();
  const [selected, setSelected] = useState<string | null>(null);
  const [samples, setSamples] = useState<Samples | null>(null);
  const [settings, setSettings] = useState<IndustrySettings>({});

  useEffect(() => {
    setSelected(readIndustry(user?.id));
  }, [user?.id]);

  // No level started (a new or reset account): a choice from an earlier go doesn't count
  const pickedHere = useRef(false);
  useEffect(() => {
    if (levels?.length !== 0 || pickedHere.current) return;
    setSelected(null);
    try {
      localStorage.removeItem(storageKey(user?.id));
    } catch {
      // Remembering the choice is a convenience only
    }
  }, [levels, user?.id]);

  // Which GSN samples and ready-made models exist decides which cards are live or "coming soon"
  useEffect(() => {
    getSamples()
      .then(setSamples)
      .catch(() => setSamples({ datasets: [], models: [] }));
    // Difficulty set by the superadmin; without it the cards just show no bar
    getIndustrySettings()
      .then((res) => setSettings(res.industries || {}))
      .catch(() => undefined);
  }, []);

  const pick = (id: string) => {
    pickedHere.current = true;
    setSelected(id);
    try {
      localStorage.setItem(storageKey(user?.id), id);
    } catch {
      // Remembering the choice is a convenience only
    }
  };

  const photo = INDUSTRIES.find((i) => i.id === selected)?.photo ?? INDUSTRIES[0].photo;
  const industry = INDUSTRIES.find((i) => i.id === selected);

  return (
    <>
      {/* Hero: only before a plan is chosen. With a plan or trial the industries come first */}
      {onChoosePlan && (
        <motion.section
          variants={fadeInUpVariants}
          aria-label="Vision-M Playground"
          className="overflow-hidden rounded-2xl bg-pg-ink text-pg-text"
        >
          <div className="grid items-center gap-8 p-6 md:p-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-pg-muted">
                GSN · Vision-M Playground
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl md:text-5xl">
                Pick a world.
                <br />
                <span className="text-pg-accent">Teach AI to see it.</span>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-pg-muted md:text-base">
                From the circuit board in your phone to the parts in a car. Turn your curiosity into an inspection
                project.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2 text-xs">
                {["6 industry worlds", "No code needed", "Learn by experimenting"].map((chip) => (
                  <li key={chip} className="rounded-full border border-pg-line px-3 py-1.5 text-pg-text">
                    {chip}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button onClick={onChoosePlan} className="gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90">
                  Choose Playground · ₹999/month
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <span className="text-xs text-pg-muted">Look around first: pick a world below to see its challenges.</span>
              </div>
            </div>
            <div className="relative hidden overflow-hidden rounded-xl border border-pg-line sm:block">
              <DefectPhoto name={photo} />
              {/* Scanner line sweeping over the picture, like an inspection camera */}
              <div aria-hidden className="scan-line pointer-events-none absolute inset-x-0" />
            </div>
          </div>
        </motion.section>
      )}

      {/* Industry cards */}
      <motion.section id="pick-industry" variants={fadeInUpVariants} aria-labelledby="industry-heading" className="scroll-mt-4">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              01 / Choose your industry
            </p>
            <h3 id="industry-heading" className="mt-1 text-lg font-semibold text-foreground">
              Where will curiosity take you?
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">Choose one to unlock challenges</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Industry">
          {INDUSTRIES.map(({ id, name, tagline, recommended, cover }, i) => {
            const isSelected = id === selected;
            const difficulty = settings[id]?.difficulty ?? null;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => pick(id)}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-xl border bg-card p-5 text-left transition-colors",
                  "hover:border-ring/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected && "border-ring bg-secondary/60 ring-1 ring-ring"
                )}
              >
                <span className="relative -mx-5 -mt-5 block h-36 overflow-hidden bg-pg-ink">
                  <img
                    src={`/landing/${cover}.webp`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  {recommended && (
                    <span className="absolute left-3 top-3 rounded-full bg-pg-accent px-2.5 py-1 text-[11px] font-semibold text-pg-ink">
                      Recommended
                    </span>
                  )}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-card p-1.5 text-muted-foreground" aria-hidden="true">
                  {isSelected ? (
                    <Check className="h-4 w-4 text-ring" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  )}
                </span>
                <span className="mt-auto pt-4 font-semibold text-foreground">{name}</span>
                <span className="mt-1 text-sm text-muted-foreground">{tagline}</span>
                <span className="mt-3 flex items-center justify-between gap-3">
                  {difficulty ? <DifficultyBar difficulty={difficulty} /> : <span />}
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    World / {String(i + 1).padStart(2, "0")}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Challenges for the picked industry */}
      {industry && (
        <Challenges
          industry={industry}
          samples={samples}
          onStartMission={onStartMission}
          onChoosePlan={onChoosePlan}
          path={path}
          levels={levels}
        />
      )}
    </>
  );
};

/** Where a card is on the challenge path */
type PathStep = { state: "done" | "next" };

const PathBadge: React.FC<{ state: PathStep["state"] }> = ({ state }) =>
  state === "done" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-success">
      <Check className="h-3 w-3" aria-hidden="true" /> Done
    </span>
  ) : (
    <span className="rounded-full bg-pg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pg-ink">
      Next
    </span>
  );

/** A challenge card's frame: label, picture, title, text and the action (or "coming soon") */
const ChallengeCard: React.FC<{
  kicker: string;
  picture: React.ReactNode;
  title: string;
  children: React.ReactNode;
  action?: { label: string; onClick: () => void; primary?: boolean; Icon: LucideIcon };
  soon?: string;
  /** Before a plan is chosen: the action is replaced by "Unlocks with Playground" */
  onLocked?: () => void;
  step?: PathStep | null;
}> = ({ kicker, picture, title, children, action, soon, onLocked, step }) => {
  return (
  <article className={cn("flex flex-col rounded-xl border bg-background/40 p-4", soon && "opacity-75")}>
    <div className="flex min-h-5 items-center justify-between gap-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{kicker}</p>
      {step && !soon && !onLocked && <PathBadge state={step.state} />}
    </div>
    <div className="mt-3 aspect-[1672/941] overflow-hidden rounded-lg bg-pg-ink">{picture}</div>
    <h4 className="mt-4 font-semibold text-foreground">{title}</h4>
    <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</div>
    <div className="mt-auto pt-5">
      {soon ? (
        <Button variant="outline" className="w-full gap-1.5" disabled>
          <Clock className="h-4 w-4" aria-hidden="true" />
          {soon}
        </Button>
      ) : onLocked ? (
        <Button variant="outline" className="w-full gap-1.5" onClick={onLocked}>
          <Lock className="h-4 w-4" aria-hidden="true" />
          Unlocks with Playground
        </Button>
      ) : (
        action && (
          <Button variant={action.primary ? "default" : "outline"} className="w-full gap-1.5" onClick={action.onClick}>
            {action.label}
            <action.Icon className="h-4 w-4" aria-hidden="true" />
          </Button>
        )
      )}
    </div>
  </article>
  );
};

/** What the student will do in a level, in order */
const LevelSteps: React.FC<{ steps: string[] }> = ({ steps }) => (
  <ol className="mt-3 space-y-1.5">
    {steps.map((step, i) => (
      <li key={step} className="flex gap-2">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-medium text-foreground">
          {i + 1}
        </span>
        <span>{step}</span>
      </li>
    ))}
  </ol>
);

/** Lime tag in a card picture's top-left corner */
const Tag: React.FC<{ Icon: LucideIcon; children: React.ReactNode }> = ({ Icon, children }) => (
  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded bg-pg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pg-ink">
    <Icon className="h-3 w-3" aria-hidden="true" /> {children}
  </span>
);

const Challenges: React.FC<{
  industry: Industry;
  samples: Samples | null;
  onStartMission: (industryName: string, mission: Mission, mode: MissionMode) => void;
  onChoosePlan?: () => void;
  path: PathProgress | null;
  levels: LevelProgress[] | null;
}> = ({ industry, samples, onStartMission, onChoosePlan, path, levels }) => {
  const navigate = useNavigate();
  const guided = industry.guided;
  const loading = samples === null;
  const sample = guided ? samples?.datasets.find((d) => sameProject(d.project, guided.sample)) : undefined;
  const guidedMission: Mission | null = guided ? { title: guided.title, sample: guided.sample } : null;
  const startGuided = () => {
    if (guidedMission) onStartMission(industry.name, guidedMission, "guided");
  };

  // This industry's Beginner and Moderate, the student's Advanced, and whether any Beginner is done
  // (older accounts: the old guided path)
  const beginner = guided ? levels?.find((l) => l.level === BEGINNER && l.mission === guided.title) : undefined;
  const moderate = guided ? levels?.find((l) => l.level === MODERATE && l.projectExists && sameProject(l.sample ?? "", guided.sample)) : undefined;
  const advanced = levels?.find((l) => l.level === ADVANCED && l.projectExists);
  const anyBeginnerDone = !!levels?.some((l) => l.level === BEGINNER && l.finishedAt) || !!(path?.guidedDone && path.practiceDone);
  const inOrder = [guided ? beginner : null, guided ? moderate : null, advanced];
  const nextUp = inOrder.findIndex((l) => l !== null && !l?.finishedAt);
  const stepOf = (i: number): PathStep | null => (!levels ? null : inOrder[i]?.finishedAt ? { state: "done" } : i === nextUp ? { state: "next" } : null);
  const showBeginnerTip = !!guidedMission && !anyBeginnerDone && !moderate?.completedSteps.length && !advanced?.completedSteps.length;
  const noSample = !guided || (!loading && !sample);
  const actionLabel = (name: string, l?: LevelProgress) => (l?.finishedAt ? `Open ${name} again` : l?.completedSteps.length ? `Continue ${name}` : `Start ${name}`);

  return (
    <motion.section
      key={industry.id}
      id="pick-level"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      aria-labelledby="challenge-heading"
      className="scroll-mt-4 rounded-2xl border bg-card p-5 md:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            02 / Pick your level
          </p>
          <h3 id="challenge-heading" className="mt-1 text-lg font-semibold text-foreground">
            {industry.name}: what will you inspect?
          </h3>
        </div>
        <span className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
          Find &amp; mark defects
        </span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Learn every step first, practise on GSN&apos;s photos, then build your own model on your own photos.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* Beginner: every step explained on GSN's labelled sample */}
        <ChallengeCard
          kicker="Beginner · Learn every step"
          title={guided?.title ?? "Learn on a sample"}
          picture={
            <div className="relative h-full w-full">
              <DefectPhoto name={industry.photo} />
              <Tag Icon={Sparkles}>Labelled by GSN</Tag>
            </div>
          }
          soon={noSample ? "Beginner coming soon" : undefined}
          onLocked={onChoosePlan}
          step={stepOf(0)}
          action={
            guidedMission
              ? {
                  label: actionLabel("Beginner", beginner),
                  primary: nextUp === 0,
                  Icon: ArrowRight,
                  onClick: startGuided,
                }
              : undefined
          }
        >
          {guided && sample ? (
            <>
              Learn how AI inspection works on {sample.totalImages} {guided.photoNoun} photos that GSN has already
              labelled.
              <LevelSteps
                steps={[
                  `See what goes wrong, like ${guided.finds}, and how it is labelled`,
                  "Try out how a model learns, its settings and its scores",
                  "Pass a short final test",
                ]}
              />
            </>
          ) : (
            "We're preparing a labelled GSN dataset for this industry."
          )}
        </ChallengeCard>

        {/* Moderate: GSN's photos, the student's labels and model, in a practice space */}
        <ChallengeCard
          kicker="Moderate · Practise for real"
          title={guided ? `${guided.sample} practice` : "Practise on GSN's photos"}
          picture={
            <div className="relative h-full w-full">
              <DefectPhoto name={industry.photo} />
              <Tag Icon={Sparkles}>Your labels</Tag>
            </div>
          }
          soon={noSample ? "Moderate coming soon" : undefined}
          onLocked={onChoosePlan}
          step={stepOf(1)}
          action={
            guidedMission
              ? {
                  label: actionLabel("Moderate", moderate),
                  primary: nextUp === 1,
                  Icon: ArrowRight,
                  onClick: () => (moderate ? navigate(`/dataset/${moderate.projectId}`) : onStartMission(industry.name, guidedMission, "practice")),
                }
              : undefined
          }
        >
          {guided && sample ? (
            <>
              Label GSN&apos;s {guided.photoNoun} photos yourself and train a real model on them. It doesn&apos;t use your project.
              <LevelSteps
                steps={[
                  "Warm up: your boxes are checked against GSN's",
                  "Label the photos your model learns from",
                  "Train a real model",
                  "Test it and make a report",
                ]}
              />
            </>
          ) : (
            "We're preparing a labelled GSN dataset for this industry."
          )}
        </ChallengeCard>

        {/* Advanced: the student's own project: their photos, their labels, their model */}
        <ChallengeCard
          kicker="Advanced · Your own model"
          title="Your own inspection"
          picture={
            <div className="relative h-full w-full">
              <DefectPhoto name={industry.photo} />
              <Tag Icon={Sparkles}>Your photos</Tag>
            </div>
          }
          onLocked={onChoosePlan}
          step={stepOf(2)}
          action={{
            label: actionLabel("Advanced", advanced),
            primary: nextUp === 2,
            Icon: ArrowRight,
            onClick: () => onStartMission(industry.name, { title: "Advanced" }, "own"),
          }}
        >
          Build a model that finds a defect you choose, for example {industry.own.example}, using your own photos.
          <LevelSteps
            steps={[
              "Name your project and upload your photos",
              "Mark the defects on them",
              "Train your own model",
              "Test it on new photos and make a report",
            ]}
          />
          {showBeginnerTip && <span className="mt-2 block text-xs">New to this? Beginner is a helpful place to start.</span>}
        </ChallengeCard>
      </div>
    </motion.section>
  );
};
