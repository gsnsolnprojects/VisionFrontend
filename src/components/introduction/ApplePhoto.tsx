import React from "react";
import { BoxMark, CheckedPhoto, ImageMark, Marks, ShapeMark, WholePhotoMark, type Box } from "./CheckedPhoto";
import type { ModelTypeId } from "./modelTypes";

/** One bad apple (photo: Fructibus, Wikimedia Commons, CC0), marked the way each type of model would answer */

export const APPLE = "/playground/intro/apple.jpg";
export const APPLE_HEAT = "/playground/intro/apple-heat.png";

const BOXES: Box[] = [
  { x: 187, y: 361, w: 134, h: 173 },
  { x: 543, y: 270, w: 224, h: 166 },
];
/** The exact shape of the same two spots */
const OUTLINES = [
  "204,368 194,391 194,399 199,403 197,440 201,447 206,448 207,461 213,465 213,472 220,483 226,485 236,507 244,508 247,517 257,518 264,526 277,526 279,518 283,516 283,508 296,506 302,500 306,491 306,479 313,472 313,448 307,444 304,408 276,374 267,374 258,379 237,379 228,372",
  "550,311 550,326 558,338 560,351 565,358 579,359 579,373 586,383 606,390 614,401 633,402 646,411 667,411 685,428 696,428 712,417 717,403 723,397 734,393 748,377 759,371 756,323 738,308 738,297 687,298 680,294 665,293 662,287 619,284 618,277 602,279 602,285 596,290 586,310 553,308",
];

const ALT: Record<ModelTypeId | "plain", string> = {
  plain: "An apple with two dark spots",
  classification: "An apple with two dark spots, marked bad as a whole",
  detection: "The same apple, with a box around each of the two dark spots",
  segmentation: "The same apple, with the exact shape of each dark spot coloured in",
  anomaly: "The same apple in blue, with the two dark spots glowing red",
};

const Answer: React.FC<{ type: ModelTypeId }> = ({ type }) => {
  if (type === "anomaly") return <ImageMark image={APPLE_HEAT} />;
  return (
    <Marks>
      {type === "classification" && <WholePhotoMark label="BAD" />}
      {type === "detection" && BOXES.map((box) => <BoxMark key={box.x} box={box} label="Bad spot" />)}
      {type === "segmentation" && OUTLINES.map((points) => <ShapeMark key={points} points={points} />)}
    </Marks>
  );
};

export const ApplePhoto: React.FC<{ type: ModelTypeId; checked: boolean; className?: string }> = ({ type, checked, className }) => (
  <CheckedPhoto image={APPLE} alt={ALT[checked ? type : "plain"]} checked={checked} className={className}>
    <Answer type={type} />
  </CheckedPhoto>
);
