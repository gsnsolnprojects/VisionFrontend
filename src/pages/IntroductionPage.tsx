import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { RECOMMENDED_SAMPLE } from "@/components/dashboard/IndustryPicker";
import { InspectorGame } from "@/components/introduction/InspectorGame";
import { FourTypes } from "@/components/introduction/FourTypes";
import { StartWithDetection } from "@/components/introduction/StartWithDetection";
import { WelcomeScreen } from "@/components/introduction/WelcomeScreen";
import { WhereUsed } from "@/components/introduction/WhereUsed";
import { WhichOne } from "@/components/introduction/WhichOne";
import { markIntroDone } from "@/components/introduction/introProgress";
import { KnowMore } from "@/components/learning/KnowMore";
import type { TopicId } from "@/components/learning/topics";
import { BILLING_ROUTE } from "@/contexts/plan-access-context";
import { useToast } from "@/hooks/use-toast";
import { useProfile } from "@/hooks/useProfile";
import { getSamples } from "@/lib/api/samples";
import { useWorkspaceKind } from "@/lib/workspaceKind";
import { cn } from "@/lib/utils";

/**
 * The Introduction (/introduction), before Beginner: what machine vision is for, the four
 * main types of models and how each one works, then why the Playground begins with object detection. A
 * welcome, then five hands-on screens, each following on from the one before; any of them can be skipped. It needs no plan and uses no allowance.
 */

/** The welcome has its own title and way on, so it has no Body */
const SCREENS: { name: string; title: string; text: string; more?: TopicId[]; Body?: React.FC }[] = [
  { name: "Welcome", title: "", text: "" },
  {
    name: "The problem",
    title: "First, try the job yourself",
    text: "Imagine you work in a medicine factory. Strips of tablets come past you, and some have a tablet missing. If you miss one, it reaches a patient. Can you catch them all?",
    more: ["machine-vision", "errors"],
    Body: InspectorGame,
  },
  {
    name: "Where it's used",
    title: "One idea, many industries",
    text: "You've checked tablet strips. Now see what other factories need to check, and what a camera with AI finds there.",
    more: ["inspection-line"],
    Body: WhereUsed,
  },
  {
    name: "Types of AI",
    title: "Meet the four main types of AI",
    text: "In each of those places, an AI model did the checking. AI models that look at photos come in four main types, and each one gives a different kind of answer.",
    more: ["model-types"],
    Body: FourTypes,
  },
  {
    name: "Your turn",
    title: "Which one would you use?",
    text: "You've met the four types. Here are four real jobs. Read each one, then pick the AI that fits it best.",
    more: ["model-types"],
    Body: WhichOne,
  },
  {
    name: "Start",
    title: "Let's start with object detection",
    text: "You know the four types now. This is the one we begin with: you'll learn it in Beginner, practise it in Moderate and build your own in Advanced.",
    more: ["object-detection"],
    Body: StartWithDetection,
  },
];

const IntroductionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useProfile();
  const preview = useWorkspaceKind() === "preview";
  const [params, setParams] = useSearchParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const { toast } = useToast();
  const [opening, setOpening] = useState(false);

  const asked = Number(params.get("screen") ?? 1);
  const index = Number.isInteger(asked) ? Math.min(Math.max(asked, 1), SCREENS.length) - 1 : 0;
  const isLast = index === SCREENS.length - 1;
  const { title, text, more, Body } = SCREENS[index];

  const { setItems: setBreadcrumbs } = useBreadcrumbs();
  useEffect(() => {
    setBreadcrumbs([{ label: "Overview", href: "/dashboard" }, { label: "Introduction" }]);
    return () => setBreadcrumbs(null);
  }, [setBreadcrumbs]);

  useEffect(() => {
    if (isLast && user?.id) markIntroDone(user.id);
  }, [isLast, user?.id]);

  // A new screen starts at its top, and a screen reader hears its title
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center" });
  }, [index]);

  const goTo = (i: number) => {
    moved.current = true;
    setParams({ screen: String(i + 1) });
  };

  const pickIndustry = () => navigate("/dashboard", { state: { pickIndustry: true } });

  const startBeginner = async () => {
    setOpening(true);
    try {
      const { datasets } = await getSamples();
      const sample = datasets.find((d) => d.project.trim().toLowerCase() === RECOMMENDED_SAMPLE?.toLowerCase());
      if (sample) navigate(`/beginner/${sample.id}`);
      else pickIndustry();
    } catch (err) {
      toast({ title: "Couldn't open Beginner", description: (err as Error).message, variant: "destructive" });
      setOpening(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <nav aria-label="Introduction screens">
        <ol className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {SCREENS.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === index ? "step" : undefined}
                aria-label={`Screen ${i + 1}: ${s.name}`}
                className="group w-full rounded py-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn("block h-1.5 rounded-full transition-colors", i <= index ? "bg-ring" : "bg-border group-hover:bg-ring/40")}
                />
                <span
                  className={cn(
                    "mt-1.5 hidden items-center gap-1 text-xs sm:flex",
                    i === index ? "font-semibold text-foreground" : "text-muted-foreground"
                  )}
                >
                  {i < index && <Check className="h-3 w-3" aria-hidden="true" />}
                  {s.name}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <motion.div
        key={index}
        className="mt-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {!Body ? (
          <WelcomeScreen headingRef={heading} onNext={() => goTo(index + 1)} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight text-foreground outline-none md:text-3xl">
                {title}
              </h1>
              {more && <KnowMore topics={more} />}
            </div>
            <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground md:text-base">{text}</p>
            <div className="mt-5">
              <Body />
            </div>
          </>
        )}
      </motion.div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        {index > 0 ? (
          <Button variant="ghost" className="gap-1.5" onClick={() => goTo(index - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
          </Button>
        ) : (
          <Button variant="ghost" className="text-muted-foreground" onClick={() => navigate("/dashboard")}>
            Skip for now
          </Button>
        )}
        {!Body ? null : !isLast ? (
          <Button className="gap-1.5" onClick={() => goTo(index + 1)}>
            Next <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : preview ? (
          <Button className="gap-1.5" onClick={() => navigate(BILLING_ROUTE)}>
            Choose Playground <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={pickIndustry}>
              Pick another industry
            </Button>
            <Button className="gap-1.5" disabled={opening} onClick={startBeginner}>
              Start Beginner <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default IntroductionPage;
