import { ask, list, steps, t, terms, vision, visual, type Study } from "./types";

export const RESULTS: Study[] = [
  {
    id: "errors",
    definition: "A model can be wrong in two ways. It can raise a false alarm on a good part, or it can miss a real defect. The two cost very different amounts, so they are always counted apart.",
    goals: ["Name the four possible outcomes of a check", "Explain why accuracy can fool you", "Work out what mistakes cost and compare two models"],
    sections: [
      {
        title: "Four things can happen",
        blocks: [
          t("Think of a smoke detector. It can ring when there's a fire, and stay quiet when there isn't. Those are the two right answers. It can also ring because of burnt toast, or stay quiet during a real fire. Both are mistakes, but nobody would call them equally bad."),
          { kind: "table", head: ["", "The part is bad", "The part is good"], rows: [["The model says “defect”", "Found (true positive, TP)", "False alarm (false positive, FP)"], ["The model says nothing", "Missed (false negative, FN)", "Rightly passed (true negative, TN)"]] },
          t("This table is called a **confusion matrix**. The textbook names are easy to read once you know the trick. The second word is what the model said: “positive” means it said “defect”. The first word tells you whether that was right."),
          t("You can count whole parts or single boxes. When you count boxes, the last field stays empty: nobody can say in how many places the model was right to draw nothing."),
        ],
      },
      {
        title: "Why accuracy isn't enough",
        blocks: [
          { kind: "formula", name: "Accuracy", top: "right answers", bottom: "all answers" },
          { kind: "example", title: "The laziest model in the world", steps: ["1,000 parts, and 5 of them are bad.", "A “model” says “good” every single time.", "It's right 995 times: 995 ÷ 1,000 = 99.5%"], answer: "99.5% accuracy, and not one defect found." },
          t("When defects are rare, the many good parts hide the mistakes. That's why we use precision and recall, which leave the easy good parts out of the sum."),
        ],
      },
      {
        title: "What does each mistake cost?",
        blocks: [
          { kind: "formula", name: "Cost of the mistakes", plain: "misses × cost of a miss + false alarms × cost of a false alarm" },
          { kind: "example", title: "Comparing two models", steps: ["A missed part costs ₹2,000 in returns. A false alarm costs ₹10 for a second look.", "Model A: 5 misses and 20 false alarms a day. 5 × 2,000 + 20 × 10 = ₹10,200", "Model B: 1 miss and 200 false alarms a day. 1 × 2,000 + 200 × 10 = ₹4,000"], answer: "Model B makes far more mistakes and is still much cheaper." },
          visual("mistake-cost"),
          t("With other costs, the result can turn around. So find out what a mistake costs **before** you judge a model."),
        ],
      },
      {
        title: "Looking at the mistakes themselves",
        blocks: [
          t("Numbers say how many mistakes there are. The photos say why. Open the wrong answers and sort them:"),
          list("Many misses are small or dark: work on the photos, or use a larger image size.", "False alarms on dust or reflections: add such good parts to the training photos.", "The model was right and the label was wrong: correct the label."),
        ],
      },
    ],
    mistakes: [
      ["Quoting only the accuracy.", "Always give the misses and the false alarms as well, or precision and recall."],
      ["Trying to remove both mistakes with one setting.", "The confidence limit only trades one for the other. Better photos and labels reduce both."],
    ],
    summary: ["A false alarm marks a good part, a miss lets a bad one through.", "When defects are rare, a high accuracy means very little.", "The better model is the one whose mistakes cost less."],
    questions: [
      ask("The model passes a part as good, but it has a crack. What is that?", ["A miss (false negative)", "It said “nothing here”, and that was false."], ["A false alarm (false positive)", "It raised no alarm at all."], ["A true negative", "That would be a good part that was rightly passed."]),
      ask("2,000 parts, 10 of them bad. A model always says “good”. What is its accuracy?", ["99.5%", "1,990 ÷ 2,000 = 0.995. And it finds nothing."], ["0%", "It's right about all the good parts."], ["50%", "It's right for 1,990 of 2,000 parts."]),
      ask("A miss costs ₹500, a false alarm ₹50. What do 2 misses and 10 false alarms cost?", ["₹1,500", "2 × 500 + 10 × 50 = 1,000 + 500."], ["₹1,000", "That's only the misses."], ["₹6,600", "Multiply each count by its own cost, then add."]),
    ],
    related: ["precision-recall", "confidence", "map"],
  },
  {
    id: "precision-recall",
    definition: "Precision tells you how far you can trust an alarm. Recall tells you how many of the real defects were found. You need both to judge a model.",
    goals: ["Work out precision, recall and F1", "Explain why one often falls when the other rises", "Predict what happens to precision when defects are rare"],
    sections: [
      {
        title: "Two questions",
        blocks: [
          t("You go to pick mushrooms. **Precision** asks about your basket: how many of these can really be eaten? **Recall** asks about the forest: of all the good mushrooms there, how many did you find?"),
          t("If you only pick the one mushroom you're completely sure of, your precision is perfect and your recall is terrible. If you pick everything, it's the other way round."),
          { kind: "formula", name: "Precision", top: "found (TP)", bottom: "found (TP) + false alarms (FP)" },
          { kind: "formula", name: "Recall", top: "found (TP)", bottom: "found (TP) + missed (FN)" },
          t("The top is the same. Only the bottom differs. Precision divides by everything the **model** marked, recall by everything that was **really** there."),
        ],
      },
      {
        title: "A full example",
        blocks: [
          { kind: "example", title: "20 defects in the test photos", steps: ["The model marks 24 places. 18 of them are real defects, 6 are false alarms.", "20 − 18 = 2 defects were missed.", "Precision: 18 ÷ (18 + 6) = 18 ÷ 24 = 75%", "Recall: 18 ÷ (18 + 2) = 18 ÷ 20 = 90%"], answer: "It finds 9 of 10 defects, and 1 alarm in 4 is false." },
          visual("outcomes"),
        ],
      },
      {
        title: "Why the line looks different from the test",
        blocks: [
          t("In a test, perhaps half of the photos show a defect. On the line it may be one part in a thousand. Recall doesn't care, because it only looks at the bad parts. But precision can fall sharply, because now there are far more good parts that could raise a false alarm."),
          { kind: "example", title: "The same model, in two places", steps: ["It finds 90% of the bad parts, and raises a false alarm on 1% of the good ones.", "Test, 100 bad and 100 good parts: 90 found, 1 false alarm. Precision 90 ÷ 91 = 99%.", "Line, 10 bad and 9,990 good parts: 9 found, about 100 false alarms. Precision 9 ÷ 109 = 8%."], answer: "The model is the same. Only the share of bad parts has changed." },
          visual("rare"),
          t("So before you promise a customer anything, find out how rare the defect really is. For rare defects, the false alarms on good parts must be **extremely** few, or people stop believing the system."),
        ],
      },
      {
        title: "Why they pull against each other",
        blocks: [
          t("If you ask the model to speak up at the slightest doubt, it finds more defects, so recall rises. It also raises more false alarms, so precision falls. If it may only speak when it's very sure, the opposite happens. The confidence limit is the knob for this."),
          t("A **better model** is different: it raises both at once. That needs better photos and labels, not another limit."),
        ],
      },
      {
        title: "F1: both in one number",
        blocks: [
          t("Sometimes you need one number to compare models. The normal average isn't suitable: a model with 100% recall and 2% precision would get 51%, although it's useless. F1 only becomes high when **both** are high."),
          { kind: "formula", name: "F1", top: "2 × precision × recall", bottom: "precision + recall" },
          { kind: "example", title: "F1 for our model", steps: ["2 × 0.75 × 0.90 = 1.35", "0.75 + 0.90 = 1.65", "1.35 ÷ 1.65 = 0.82"], answer: "F1 is 82%. The useless model above would get about 4%." },
        ],
      },
      {
        title: "Which one matters more?",
        blocks: [
          { kind: "table", head: ["Product", "Worse mistake", "Watch"], rows: [["Medicine, brakes, food", "A bad part reaches someone", "Recall"], ["Cheap parts, a person checks again", "A miss, as a second look costs little", "Recall"], ["Costly parts that are scrapped at once", "Throwing away good ones", "Precision"]] },
          vision("When you test a model on GSN's sample photos, Vision-M counts the boxes it found, missed and added. With these three numbers you can work out precision and recall yourself."),
        ],
      },
    ],
    mistakes: [
      ["Mixing up the two.", "Precision looks at the model's alarms. Recall looks at the real defects."],
      ["Trusting 100% recall from a small test.", "Finding 4 of 4 defects is nice, but it proves little. Test with more."],
    ],
    summary: ["Precision = found ÷ everything the model marked.", "Recall = found ÷ everything that was really there.", "F1 is only high when both are high."],
    questions: [
      ask("The model marks 10 places, 8 of them rightly. There were 16 defects. What is the recall?", ["50%", "8 ÷ 16 = 50%. Half of the defects were missed."], ["80%", "That's the precision: 8 ÷ 10."], ["62.5%", "That's 10 ÷ 16. Count only the right ones: 8."]),
      ask("Which model would you choose for medicine strips?", ["Recall 99%, precision 80%", "Almost nothing slips through. The false alarms can be checked again."], ["Recall 80%, precision 99%", "One in five faulty strips would reach patients."], ["Both are the same", "F1 is the same, but the mistakes are very different."]),
      ask("A model raises just one alarm, and it's right. There were 50 defects. What is true?", ["Precision 100%, recall 2%", "1 ÷ 1 = 100% and 1 ÷ 50 = 2%."], ["Precision 2%, recall 100%", "It's the other way round."], ["Both are 100%", "It missed 49 defects."]),
    ],
    related: ["errors", "confidence", "map"],
  },
  {
    id: "iou",
    definition: "IoU stands for Intersection over Union. It measures how well two boxes cover each other, from 0 (nothing in common) to 1 (exactly the same).",
    goals: ["Work out the IoU of two boxes", "Explain what the limit of 0.5 is for", "See why small defects are judged more strictly"],
    sections: [
      {
        title: "Close enough?",
        blocks: [
          t("Two people draw a box around the same scratch. The boxes will never be exactly alike, and both are fine. So we can't ask whether the model's box is **equal** to yours. We have to ask whether it's **close enough**, and for that we need a number."),
          { kind: "formula", name: "IoU", top: "area that both boxes share", bottom: "area that both cover together" },
          t("“Together” counts the shared part only once. The quickest way to get it: add both areas and take the shared one away."),
        ],
      },
      {
        title: "Working it out",
        blocks: [
          { kind: "example", title: "A box that has slipped a little", steps: ["Your label is 100 wide and 80 high: 8,000. The model's box is just as large, but 20 further right and 10 further down.", "The shared part is 80 wide and 70 high: 80 × 70 = 5,600", "Together: 8,000 + 8,000 − 5,600 = 10,400", "5,600 ÷ 10,400 = 0.54"], answer: "IoU is 0.54, only just above one half." },
          t("That surprises most people. The box looks nearly right, and still gets only 0.54. IoU is a strict measure, and 0.7 is already a good fit."),
          visual("overlap"),
        ],
      },
      {
        title: "Where the limit comes in",
        blocks: [
          t("To count found and missed defects, we need a yes or no. Usually, an IoU of **0.5 or more** counts as found, if the class is right too. The “50” in mAP50 stands for this limit."),
          t("What happens below it? A box with an IoU of 0.3 isn't counted as found. It becomes a false alarm, and the defect counts as missed. One badly placed box is punished twice."),
        ],
      },
      {
        title: "Small defects are harder",
        blocks: [
          t("If two boxes of 100 × 100 pixels are 5 pixels apart sideways, the IoU is about 0.90. With boxes of 10 × 10, the same 5 pixels leave only 0.33."),
          { kind: "table", head: ["Box", "5 pixels apart", "IoU"], rows: [["100 × 100", "9,500 ÷ 10,500", "0.90"], ["10 × 10", "50 ÷ 150", "0.33"]] },
          t("So for small defects, tight labels and enough pixels are especially important."),
        ],
      },
      {
        title: "Also used inside the model",
        blocks: [
          t("IoU does two more jobs. During training, a version of it is used in the loss, to pull the boxes into place. And when a model gives several boxes for one defect, IoU tells which ones are duplicates."),
          vision("Vision-M uses the same limit when it compares the model's boxes with the right answers of GSN's sample photos: from an IoU of 0.5, with the right name, a box counts as found."),
        ],
      },
    ],
    mistakes: [
      ["Reading an IoU of 0.6 as “60% right”, which sounds poor.", "For boxes, 0.6 is a decent fit. Look at the picture as well as the number."],
      ["Adding the two areas and forgetting to take away the shared part.", "Then the shared part is counted twice, and the IoU comes out too low."],
    ],
    summary: ["IoU = shared area ÷ area covered together.", "From 0.5, a box usually counts as found.", "Small shifts matter much more for small defects."],
    questions: [
      ask("Two boxes have an area of 100 each and share 50. What is the IoU?", ["0.33", "Together they cover 100 + 100 − 50 = 150, and 50 ÷ 150 = 0.33."], ["0.50", "Divide by the area covered together, not by one box."], ["0.25", "You counted the shared part twice: 50 ÷ 200."]),
      ask("The model's box has an IoU of 0.4 with your label. How is it counted with the limit 0.5?", ["As a false alarm, and the defect as missed", "The box isn't good enough, so nothing has found the defect."], ["As found", "It would need at least 0.5."], ["It isn't counted at all", "Every box and every label is counted."]),
      ask("What does an IoU of 1 mean?", ["The two boxes are exactly the same", "The shared area is as large as the area covered together."], ["The boxes just touch", "Then they share nothing, and the IoU is 0."], ["The model is completely sure", "That would be the confidence. IoU is about the position."]),
    ],
    related: ["map", "object-detection", "labelling"],
  },
  {
    id: "map",
    definition: "mAP sums up a detection model in one number between 0 and 1. It looks at how many defects are found, how many alarms are false and whether the boxes are in the right place.",
    goals: ["Take the name apart, word by word", "Work out a small average precision by hand", "Tell mAP50 from mAP50-95 and read both sensibly"],
    sections: [
      {
        title: "Why one more score?",
        blocks: [
          t("Precision and recall depend on the confidence limit. Move it, and both change. So which limit should you use to compare two models? mAP avoids the question: it looks at **all** limits at once."),
          t("The name, read from the back:"),
          terms(["P: precision", "How far an alarm can be trusted."], ["AP: average precision", "Precision, averaged over all levels of recall. One number for one class."], ["mAP: mean average precision", "The average of the AP of all classes."]),
        ],
      },
      {
        title: "Building the curve",
        blocks: [
          t("Put all the model's answers in order, the surest first. Accept one after the other, and work out precision and recall each time. A right answer pushes recall up. A wrong one pulls precision down. Together, the points form the **precision-recall curve**."),
          visual("pr-curve"),
        ],
      },
      {
        title: "From the curve to a number",
        blocks: [
          t("The average precision is the **area under this curve**. A perfect model stays at the top until all defects are found, and its area is 1. For each step in recall, we take the best precision that is still to come, so that small dips don't count."),
          { kind: "example", title: "The model above: 5 real defects, 6 answers", steps: ["Right, right, wrong, right, wrong, right. Every right answer adds 1 ÷ 5 = 0.20 to recall.", "The first two: precision 1.00. That's 0.20 × 1.00 twice, so 0.40.", "The third right one, after 4 answers: 3 ÷ 4 = 0.75. It adds 0.20 × 0.75 = 0.15.", "The fourth right one, after 6 answers: 4 ÷ 6 = 0.67. It adds 0.20 × 0.67 = 0.13.", "The fifth defect is never found and adds nothing."], answer: "AP = 0.40 + 0.15 + 0.13 = 0.68" },
          { kind: "formula", name: "mAP", top: "AP of all classes, added up", bottom: "number of classes" },
          { kind: "example", title: "Two classes", steps: ["“Bad head” has an AP of 0.68, “no head” has 0.90.", "(0.68 + 0.90) ÷ 2 = 0.79"], answer: "mAP is 0.79, or 79%." },
        ],
      },
      {
        title: "The numbers behind the name",
        blocks: [
          t("Before an answer counts as right, its box must overlap the label well enough. The number behind mAP is this IoU limit."),
          { kind: "table", head: ["Score", "The box must overlap by", "Good for"], rows: [["mAP50", "At least 0.50", "Does it find the defect?"], ["mAP50-95", "0.50, 0.55 … up to 0.95, averaged", "Is the box also very exact?"]] },
          t("mAP50-95 is practically always the lower one, often by a lot. That's no reason to worry. For rejecting bad parts, finding them matters more than the last pixel."),
        ],
      },
      {
        title: "Is my score good?",
        blocks: [
          { kind: "table", head: ["mAP50", "What it means"], rows: [["Above 0.80", "Strong"], ["0.50 to 0.80", "A good start. Look at the mistakes"], ["Below 0.50", "Something basic is missing: photos, labels or visible defects"]] },
          t("Always look at the AP of each class as well. A good average can hide a class that the model hardly ever finds."),
          vision("The score Vision-M shows for each model is its mAP50 on the validation photos. While it trains, you can watch the score change."),
        ],
      },
    ],
    mistakes: [
      ["Reading a mAP50 of 80% as “80 of 100 defects are found”.", "It's an area under a curve. For the share of defects found, look at recall."],
      ["Comparing scores from different test photos.", "An easy test gives a high score. Compare models on the same photos."],
    ],
    summary: ["mAP is the area under the precision-recall curve, averaged over all classes.", "mAP50 counts a box as right from an overlap of 0.5.", "Use it to compare models on the same test, and look at each class too."],
    questions: [
      ask("Three classes have an AP of 0.9, 0.9 and 0.3. What is the mAP?", ["0.70", "(0.9 + 0.9 + 0.3) ÷ 3 = 2.1 ÷ 3. One weak class is hiding in it."], ["0.90", "The third class counts just as much."], ["0.30", "mAP is the average, not the lowest."]),
      ask("What does the 50 in mAP50 mean?", ["A box must overlap the label by at least 0.5", "It's the IoU limit from which a box counts as right."], ["The model trained for 50 epochs", "The epochs have nothing to do with the name."], ["50 test photos were used", "The number of photos doesn't matter for the name."]),
      ask("Two models on the same test: A has 0.84, B has 0.79. What can you say?", ["A is better overall, but check each class", "The same test makes it a fair comparison. The details still matter."], ["A finds 84% of all defects", "That would be the recall."], ["Nothing, mAP can't be compared", "On the same test photos, it can."]),
    ],
    related: ["precision-recall", "iou", "confidence"],
  },
  {
    id: "confidence",
    definition: "Confidence is a number from 0 to 100% that the model gives with every box. It says how sure the model is. You set the limit from which you believe it.",
    goals: ["Explain what the number says and what it doesn't", "Predict what happens when the limit moves", "Choose a limit from the cost of the mistakes"],
    sections: [
      {
        title: "How sure are you?",
        blocks: [
          t("A weather report says “70% chance of rain”. It doesn't promise rain. It tells you how strongly the signs point to it, and you decide whether to take an umbrella. A model does the same with each box: “no cap, 91%”."),
          t("The number comes from the last layer of the network. It's high when the place looks much like the defects in the training photos."),
        ],
      },
      {
        title: "Sure isn't the same as right",
        blocks: [
          t("A confidence of 90% doesn't mean that exactly 9 of 10 such answers are right. A model can be very sure and wrong, above all when it sees something that wasn't in its photos. Only a test shows how often its “90%” is true."),
          t("If the two do agree, the model is called **well calibrated**. This can be checked: collect all answers of about 90% and count how many were right."),
        ],
      },
      {
        title: "The limit",
        blocks: [
          t("In the end the arm needs a yes or no. So you choose a **limit**, also called a threshold. Boxes below it are ignored."),
          { kind: "formula", name: "Mark as a defect if", plain: "confidence is at least the limit" },
          visual("limit"),
          { kind: "example", title: "Two limits, one model", steps: ["The model gives 12 answers. There are 8 real defects.", "Limit 25%: 9 boxes stay, 7 of them are right. Precision 7 ÷ 9 = 78%, recall 7 ÷ 8 = 88%.", "Limit 50%: 6 boxes stay, 5 of them are right. Precision 5 ÷ 6 = 83%, recall 5 ÷ 8 = 63%."], answer: "A higher limit makes the alarms more reliable, but more defects slip through." },
        ],
      },
      {
        title: "Choosing it",
        blocks: [
          steps("Ask what is worse for your product: a miss or a false alarm.", "Try several limits on photos with known answers.", "Take the one where the mistakes cost the least.", "Check it again after every new training. Another model needs another limit."),
          { kind: "table", head: ["Situation", "Limit"], rows: [["A miss is dangerous, such as medicine", "Lower, and let people check the alarms"], ["Good parts are expensive to lose", "Higher"], ["You don't know yet", "Start at 25% and look at the mistakes"]] },
          vision("Vision-M uses a limit of 25% when you test a model. Boxes below it aren't shown, and every box that is shown carries its confidence, so you can judge for yourself."),
        ],
      },
    ],
    mistakes: [
      ["Setting the limit to 90% to be on the safe side.", "It only silences the model. The defects it was less sure about are now missed."],
      ["Trying to repair a weak model with the limit.", "The limit swaps one mistake for the other. Better photos and labels reduce both."],
    ],
    summary: ["Confidence says how sure the model is, not whether it's right.", "A low limit finds more and raises more false alarms. A high limit does the opposite.", "Choose it by what your mistakes cost."],
    questions: [
      ask("You raise the limit from 25% to 60%. What happens?", ["Fewer false alarms, more misses", "Only the sure answers are left."], ["More false alarms, fewer misses", "That happens when you lower it."], ["The model becomes better", "The model stays the same. You only hear less from it."]),
      ask("A model marks a shadow as a crack, with 95%. What does this tell you?", ["A model can be sure and wrong", "Add photos of such shadows on good parts, so it learns the difference."], ["The shadow must be a crack", "Confidence is no proof. Look at the photo."], ["The limit is too low", "At 95%, hardly any limit would have stopped it."]),
      ask("For tablets, a missed defect could harm a patient. Which limit fits?", ["A low one, with people checking the alarms", "A few extra checks cost little compared to a miss."], ["A very high one", "Then many unsure, but real, defects would be ignored."], ["It doesn't matter", "The limit decides directly how many are missed."]),
    ],
    related: ["precision-recall", "errors", "map"],
  },
];
