import React from "react";
import { APPLE } from "./ApplePhoto";
import { BoxMark, ImageMark, Marks, WholePhotoMark, type Box } from "./CheckedPhoto";
import type { ModelTypeId } from "./modelTypes";

/** The four jobs on the "Which one would you use?" screen, one for each type of model. Detection is last: it leads on to Beginner. */

export interface Job {
  name: string;
  text: string;
  image: string;
  alt: string;
  answer: ModelTypeId;
  /** Why the right type fits */
  right: string;
  /** Why each other type isn't the best one */
  wrong: Partial<Record<ModelTypeId, string>>;
  /** What you would give it to learn from */
  give: string;
  /** What it says about the photo */
  result: string;
  /** That answer, drawn on the photo */
  marks: React.ReactNode;
  /** For a photo whose licence asks for a credit */
  credit?: { by: string; source: string; licence: string; licenceName: string };
}

const EMPTY_POCKETS: Box[] = [
  { x: 717, y: 120, w: 150, h: 150 },
  { x: 550, y: 180, w: 150, h: 150 },
  { x: 778, y: 292, w: 150, h: 150 },
  { x: 608, y: 353, w: 150, h: 150 },
  { x: 442, y: 413, w: 150, h: 150 },
];

export const RUST_MARKS = "/playground/intro/job-rust-marks.png";
export const BOARD_HEAT = "/playground/intro/job-board-heat.png";

export const JOBS: Job[] = [
  {
    name: "Sort the apples",
    text: "Apples roll past a camera. Each one goes into the “fresh” box or the “rotten” box. Nobody needs to know where the bad spot is.",
    image: APPLE,
    alt: "An apple with two dark spots",
    answer: "classification",
    right: "One answer for the whole photo is all you need here.",
    wrong: {
      detection: "It would work, but it also tells you where, which nobody needs here. There's a simpler one.",
      segmentation: "Outlining every bad spot is a lot of work when you only need to sort.",
      anomaly: "You have photos of both groups, fresh and rotten. There's a simpler one.",
    },
    give: "Photos of apples, sorted into fresh and rotten.",
    result: "“Rotten.” The apple goes into the rotten box.",
    marks: (
      <Marks>
        <WholePhotoMark label="ROTTEN" />
      </Marks>
    ),
  },
  {
    name: "Measure the rust",
    text: "A company checks its painted metal sheets for rust. If more than 5% of a sheet is rusted, it has to be repaired. How much of this one is rusted?",
    image: "/playground/intro/job-rust.jpg",
    alt: "A white painted metal sheet with patches of dark rust",
    answer: "segmentation",
    right: "To measure an area, you need its exact shape.",
    wrong: {
      classification: "It can say “rusted”, but not how much.",
      detection: "A box also covers the clean metal around the rust, so the area would come out too big.",
      anomaly: "It can point at something unusual, but it isn't made for measuring.",
    },
    give: "Photos of metal sheets, with each patch of rust traced along its edge.",
    result: "“About 17% is rusted.” That's more than 5%, so this sheet needs repair.",
    marks: <ImageMark image={RUST_MARKS} />,
    credit: { by: "Eric M Martin", source: "https://www.flickr.com/photos/11678844@N07/3316778286", licence: "https://creativecommons.org/licenses/by/2.0/", licenceName: "CC BY 2.0" },
  },
  {
    name: "Check a brand new part",
    text: "A factory has just started making a new circuit board. It has hundreds of photos of good boards, and not a single photo of a bad one.",
    image: "/playground/intro/job-board.jpg",
    alt: "A close-up of a green circuit board",
    answer: "anomaly",
    right: "It learns what normal looks like, then points out anything different.",
    wrong: {
      classification: "It needs photos of bad boards to learn from, and there are none yet.",
      detection: "It needs photos of defects with boxes around them, and there are none yet.",
      segmentation: "It needs photos of defects with outlines, and there are none yet.",
    },
    give: "The photos of good boards, which the factory already has.",
    result: "“Something looks unusual here.” A person takes a look, and finds a broken line.",
    marks: <ImageMark image={BOARD_HEAT} />,
  },
  {
    name: "Find the missing tablets",
    text: "Tablet strips come past a camera. The factory wants to know which pockets are empty, and how many there are on each strip.",
    image: "/playground/intro/job-strip.jpg",
    alt: "An orange tablet strip with ten pockets, some of them empty",
    answer: "detection",
    right: "It finds each one, shows where it is, and you can count them.",
    wrong: {
      classification: "It can say “bad strip”, but not which pockets are empty, or how many.",
      segmentation: "It would work, but tracing the exact shape of every pocket is extra work you don't need here.",
      anomaly: "It can point at something unusual, but it can't tell you that it's an empty pocket.",
    },
    give: "Photos of strips, with a box drawn around each empty pocket.",
    result: "“5 empty pockets.” There's a box around each one.",
    marks: (
      <Marks>
        {EMPTY_POCKETS.map((box) => (
          <BoxMark key={`${box.x}-${box.y}`} box={box} label="" />
        ))}
      </Marks>
    ),
  },
];
