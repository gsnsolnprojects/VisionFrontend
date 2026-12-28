import { useEffect, useMemo, useState } from "react";
import type { Box } from "@/components/playground/LabelledThumbnail";
import { apiRequest } from "@/lib/api/config";
import { isGoodKind, niceName } from "./stories";

export interface SampleFile {
  id: string;
  storedName: string;
  originalName: string;
  folder: string | null;
}

/** One kind of thing the model looks for, with a real example of it */
export interface Kind {
  c: number;
  name: string;
  good: boolean;
  fileId: string;
  box: Box;
}

export interface LessonPhotos {
  datasetId: string;
  classNames: string[];
  kinds: Kind[];
  /** Photos to explain things on, each with one clear box, defects first */
  examples: { fileId: string; box: Box }[];
}

const PICKED = 40;

/** Chosen by eye to come first: bottles that stand upright on a plain, dark background */
const FIRST = ["3997d7509aaf", "978b89c47560", "0ce7ef83a997", "22ad11405edc", "a8c9b9109677", "f667444b63c9", "5f71a2b272e8", "8c2b334ff627"];
const rankOf = (f: SampleFile) => {
  const at = FIRST.findIndex((name) => f.storedName.startsWith(name) || f.originalName.startsWith(name));
  return at === -1 ? FIRST.length : at;
};

/** How well a box works in a lesson: big enough to see, with room around it for the poor boxes shown beside it */
const clearness = (b: Box) => {
  const room = Math.min(b.x / b.w, b.y / b.h, (1 - b.x - b.w) / b.w, (1 - b.y - b.h) / b.h);
  return Math.min(b.w * b.h, 0.12) + Math.min(Math.max(room, 0), 0.7) * 0.4;
};

/** A long part like a nail lies straight in the photo when its box is long and thin. Only for showing the kinds: a thin box is hard to teach labelling on. */
const straightness = (b: Box) => Math.min(Math.max(b.w / b.h, b.h / b.w), 6) * 0.15;

/** Real labelled photos from the sample for the lessons. Null while loading; empty lists if there are none. */
export function useLessonPhotos(datasetId: string, files: SampleFile[] | null): LessonPhotos | null {
  const [photos, setPhotos] = useState<LessonPhotos | null>(null);
  // Real photos rather than the changed copies, spread through the whole dataset
  const idsKey = useMemo(() => {
    if (!files) return null;
    const originals = files.filter((f) => !/_aug_\d+/i.test(f.storedName) && !/_aug_\d+/i.test(f.originalName));
    const from = originals.length >= 8 ? originals : files;
    const step = Math.max(1, Math.floor(from.length / PICKED));
    const chosen = from.filter((f) => rankOf(f) < FIRST.length).sort((a, b) => rankOf(a) - rankOf(b));
    const others = from.filter((f, i) => i % step === 0 && !chosen.includes(f));
    return [...chosen, ...others].slice(0, PICKED).map((f) => f.id).join(",");
  }, [files]);
  const chosenCount = useMemo(() => files?.filter((f) => rankOf(f) < FIRST.length && !/_aug_\d+/i.test(f.storedName) && !/_aug_\d+/i.test(f.originalName)).length ?? 0, [files]);

  useEffect(() => {
    if (idsKey === null) return;
    const ids = idsKey ? idsKey.split(",") : [];
    const none: LessonPhotos = { datasetId, classNames: [], kinds: [], examples: [] };
    if (!ids.length) {
      setPhotos(none);
      return;
    }
    let cancelled = false;
    apiRequest<{ classes: { index: number; name: string }[]; labels: Record<string, Box[]> }>(
      `/dataset/${encodeURIComponent(datasetId)}/file-labels?ids=${ids.map(encodeURIComponent).join(",")}`
    )
      .then((json) => {
        if (cancelled) return;
        // By index: a class hidden in the Playground (e.g. "product") leaves a gap
        const classNames: string[] = [];
        for (const c of json.classes) classNames[c.index] = c.name;
        const long = classNames.some((n) => /\bhead\b/i.test(niceName(n)));
        const score = (b: Box) => clearness(b) + (long ? straightness(b) : 0);
        const best = new Map<number, Kind>();
        const examples: { fileId: string; box: Box; good: boolean; rank: number }[] = [];
        const fromChosen = new Set<number>();
        for (const [i, id] of ids.entries()) {
          const chosen = i < chosenCount;
          const boxes = (json.labels[id] ?? []).filter((b) => classNames[b.c]);
          for (const box of boxes) {
            const had = best.get(box.c);
            if (!had || (!fromChosen.has(box.c) && score(box) > score(had.box))) {
              best.set(box.c, { c: box.c, name: niceName(classNames[box.c]), good: isGoodKind(classNames[box.c]), fileId: id, box });
              if (chosen) fromChosen.add(box.c);
            }
          }
          const clearest = [...boxes].sort((a, b) => clearness(b) - clearness(a))[0];
          if (clearest) examples.push({ fileId: id, box: clearest, good: isGoodKind(classNames[clearest.c]), rank: chosen ? i : ids.length });
        }
        examples.sort((a, b) => Number(a.good) - Number(b.good) || a.rank - b.rank || clearness(b.box) - clearness(a.box));
        setPhotos({
          datasetId,
          classNames,
          kinds: [...best.values()].sort((a, b) => Number(b.good) - Number(a.good) || a.c - b.c),
          examples: examples.map(({ fileId, box }) => ({ fileId, box })),
        });
      })
      .catch(() => !cancelled && setPhotos(none));
    return () => {
      cancelled = true;
    };
  }, [datasetId, idsKey, chosenCount]);
  return photos;
}
