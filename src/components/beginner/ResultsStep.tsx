import React from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { OverlapHit } from "@/components/playground/TrainingTourVisuals";
import type { SampleModel } from "@/lib/api/samples";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { ExamTray, examQuestion } from "./ExamTray";
import { Board, Remember, WithPhotos } from "./lessonKit";
import type { Product } from "./products";
import type { SampleStory } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";
import { ExamPlan, TrainingDone } from "./TrainingDone";
import { runFor } from "./trainingRuns";

/** Lesson 9: the training is over, so the trained model is checked: precision, recall and mAP50, worked out on a tray of parts, then on GSN's real model */

const RealScores: React.FC<{ model: SampleModel }> = ({ model }) => (
  <dl className="grid gap-3 sm:grid-cols-3">
    {[
      { name: "Overall score (mAP50)", value: model.mAP50, text: "How well it finds defects and places its boxes." },
      { name: "Precision", value: model.precision, text: "When it says defect, how often it's right." },
      { name: "Recall", value: model.recall, text: "Of all real defects, how many it finds." },
    ].map(({ name, value, text }) => (
      <div key={name} className="rounded-xl border bg-card p-4">
        <dt className="text-sm font-medium text-foreground">{name}</dt>
        <dd className="mt-1 text-3xl font-bold tabular-nums text-foreground">{typeof value === "number" ? `${(Math.floor(value * 1000) / 10).toFixed(1)}%` : "–"}</dd>
        <dd className="mt-1 text-sm text-muted-foreground">{text}</dd>
      </div>
    ))}
  </dl>
);

/** The two mistakes and the score that watches each, before they're counted on the tray */
const MISTAKES = [
  { title: "A false alarm", text: "The model marks a good part. It gets thrown away for nothing.", score: "Precision", asks: "When it says defect, how often is it right?" },
  { title: "A missed defect", text: "The model stays quiet about a bad part. It gets sold.", score: "Recall", asks: "Of all real defects, how many did it find?" },
];

const TwoMistakes: React.FC = () => (
  <ul className="grid gap-3 sm:grid-cols-2">
    {MISTAKES.map((m) => (
      <li key={m.title} className="rounded-xl border bg-card p-4">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {m.title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{m.text}</p>
        <p className="mt-3 border-t pt-3 text-sm text-foreground">
          <span className="font-semibold">{m.score}</span> watches for this: {m.asks.charAt(0).toLowerCase() + m.asks.slice(1)}
        </p>
      </li>
    ))}
  </ul>
);

const LIES = [
  { title: "Tested on photos it learned from", text: "That's like marking an exam when the student already had the answers. Only unseen photos give an honest score." },
  { title: "Tested on only a few photos", text: "With five test photos, one lucky guess changes the score by 20%. More test photos make it steadier." },
  { title: "Tested on easy photos", text: "If every test photo was taken in perfect light, the score says nothing about a dusty, busy factory line." },
];

const HighScores: React.FC = () => (
  <ul className="grid gap-3 md:grid-cols-3">
    {LIES.map(({ title, text }) => (
      <li key={title} className="rounded-xl border bg-card p-4">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </li>
    ))}
  </ul>
);

export const ResultsStep: React.FC<TellingProps & { photos: LessonPhotos | null; model: SampleModel | null; project: string; story: SampleStory; product: Product | null }> = ({
  photos,
  model,
  project,
  story,
  product,
  ...telling
}) => {
  const { run, own } = runFor(project);
  const scenes: Scene[] = [
    {
      title: "The training is done",
      more: ["neural-networks"],
      say: [
        "You collected the photos, labelled them and chose the settings. The computer did the rest: it studied the photos again and again, until the last epoch was over.",
        "Nothing more is taught from here on. You now have a trained model.",
      ],
      show: <TrainingDone run={own ? run : null} story={story} />,
      next: "But is it any good?",
    },
    {
      title: "Now we check the model",
      more: ["data-split"],
      say: ["A student who has finished studying isn't an expert yet. First comes the exam. Our model takes one too, before anyone trusts it in a factory."],
      show: <ExamPlan part={story.part} />,
      next: "What can it get wrong?",
    },
    {
      title: "Two ways to be wrong",
      more: ["errors", "precision-recall"],
      say: ["The model can make two kinds of mistakes in its exam, and they are not the same. Each one has its own score. These scores are called metrics."],
      show: <TwoMistakes />,
      next: "How do we count that?",
    },
    {
      title: "You mark the exam",
      more: ["precision-recall"],
      say: [examQuestion(product)],
      show: <ExamTray product={product} />,
      next: "Does the box have to fit exactly?",
    },
    {
      title: "Did it point at the right place?",
      more: ["iou", "map"],
      say: [
        "Saying “there's a defect somewhere” isn't enough. The model also has to put its box on it.",
        "If its box and your label overlap by at least half, it counts as found. The one score that combines all of this is called mAP50.",
      ],
      show: (
        <WithPhotos photos={photos}>
          {(p) => (
            <Board>
              <div className="mx-auto max-w-lg">
                <OverlapHit example={{ datasetId: p.datasetId, fileId: p.examples[0].fileId, boxes: [p.examples[0].box], classNames: p.classNames }} />
              </div>
            </Board>
          )}
        </WithPhotos>
      ),
      next: model ? "Show me a real result" : "Can a high score be wrong?",
    },
    ...(model
      ? ([
          {
            title: "A real report card",
            more: ["map", "precision-recall"],
            say: ["These are the scores of the model GSN trained on this dataset. You know enough now to read them yourself: how often is it right, and how much does it miss?"],
            show: <RealScores model={model} />,
            next: "Can a high score be wrong?",
          },
        ] as Scene[])
      : []),
    {
      title: "When a high score isn't true",
      more: ["data-split", "overfitting"],
      say: ["Yes, it can. A student with 100% may simply have seen the exam before. A score is only as honest as the photos it was measured on, so watch out for these three."],
      show: (
        <div className="space-y-4">
          <HighScores />
          <Remember>low precision means good parts thrown away. Low recall means bad parts sold. Always look at both.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};

/** For the quick question: ten alarms, eight of them right */
export const EightOfTen: React.FC = () => (
  <ul className="grid max-w-md grid-cols-10 gap-1" aria-label="Ten alarms: eight are real defects, two are good parts">
    {Array.from({ length: 10 }, (_, i) => (
      <li key={i} className={cn("flex aspect-square items-center justify-center rounded-md text-white", i < 8 ? "bg-[#15803d]" : "bg-[#b45309]")}>
        {i < 8 ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
      </li>
    ))}
  </ul>
);
