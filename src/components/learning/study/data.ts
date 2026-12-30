import { ask, list, steps, t, terms, vision, visual, type Study } from "./types";

export const DATA: Study[] = [
  {
    id: "dataset",
    definition: "A dataset is the collection of photos, together with their labels, that a model learns from. It's the model's only textbook: it knows nothing about your parts beyond what is in there.",
    goals: ["Say what a good dataset contains", "Recognise an unbalanced or one-sided dataset", "Judge how many photos you need, and when to stop"],
    sections: [
      {
        title: "What belongs in it",
        blocks: [
          t("Imagine studying for a driving test from a book that only shows sunny days. You'd be in trouble in the first rain. A dataset has the same job as that book: it must show what will really happen on the line."),
          list("**Every kind of defect** you want to find, each in many different examples.", "**Good parts**, so the model learns what isn't a defect.", "**The real conditions**: the same camera, belt, light and distance that will be used later.", "**The normal variety**: parts lying differently, slightly different colours, morning and evening light."),
        ],
      },
      {
        title: "Variety beats quantity",
        blocks: [
          t("A hundred photos of the same nail, taken one after the other, teach hardly more than one. The model needs to see what **changes** and what **stays the same**. If the bent head is the only thing all bad photos have in common, it will learn the bent head."),
          t("If something else is also the same in all bad photos, the model may learn that instead. This is called a **shortcut**. A typical case: all bad parts were photographed on a Tuesday, with a different lamp."),
        ],
      },
      {
        title: "Balance between the classes",
        blocks: [
          t("A **class** is one kind of defect. If one class has far more examples than another, the model gets much more practice on it and becomes better at it."),
          { kind: "formula", name: "Imbalance", top: "labels of the most common class", bottom: "labels of the rarest class" },
          { kind: "example", title: "Is this dataset balanced?", steps: ["“Bad head” has 240 labels, “no head” has 40.", "240 ÷ 40 = 6"], answer: "Bad head has 6 times as many. Look for more photos of “no head”." },
          visual("balance"),
          t("It doesn't have to be exactly equal. In Vision-M you see a note when one class has 5 times as many labels as another, and a warning when a class has fewer than 15."),
        ],
      },
      {
        title: "How many are enough?",
        blocks: [
          t("There's no fixed number. It depends on how clear the defect is and how much everything else varies."),
          { kind: "table", head: ["Training photos", "What to expect"], rows: [["Below 50", "Very few. Good for a first try, but the score will jump around."], ["50 to 150", "A small dataset. Extra copies usually help."], ["150 to 500", "A solid start for clear defects."], ["More than 500", "Room for small, unclear or very varied defects."]] },
          t("The best way to find out is to try. Train with half of your photos, then with all of them. If the score still rises clearly, more photos will probably help. If it hardly moves, look at the quality of photos and labels instead."),
          vision("GSN's sample datasets come with labelled photos of real parts, so you can start without collecting your own."),
        ],
      },
    ],
    mistakes: [
      ["Leaving out the ugly photos.", "If the camera on the line will sometimes give a slightly dark photo, the model should have seen some."],
      ["Adding hundreds of nearly identical photos.", "Ten different situations teach more than a hundred copies of one."],
    ],
    summary: ["A model only knows what its dataset shows.", "Aim for variety: different parts, positions and light.", "Keep the classes roughly balanced, and add good parts too."],
    questions: [
      ask("A dataset has 300 labels of scratches and 30 of dents. What will probably happen?", ["The model will find scratches better than dents", "It gets ten times more practice on scratches."], ["It will find both equally well", "It learns more about what it sees more often."], ["It will find dents better because they're rare", "Rare means less practice, so it's weaker there."]),
      ask("Which 50 photos would you add?", ["50 different parts, on different days", "Each one shows something new."], ["50 photos of one part, one after the other", "They are nearly the same photo, so they teach little."], ["50 photos of another factory's part", "Those don't show what will come along your line."]),
      ask("All bad parts in your dataset lie on the left, all good ones on the right. What's the danger?", ["The model may learn “left means bad”", "It uses any clue that separates them. That's a shortcut."], ["None, the photos are tidy", "The order is exactly the problem: the position gives the answer away."], ["Training will take longer", "The time doesn't change. What it learns does."]),
    ],
    related: ["good-photos", "labelling", "data-split"],
  },
  {
    id: "good-photos",
    definition: "A model can only learn what is visible in the photo. Light, focus, exposure and framing decide how clearly a defect shows up in the pixels.",
    goals: ["Choose the right light for a defect", "Explain which faults of a photo can't be repaired", "Work out how short the exposure must be for a moving part"],
    sections: [
      {
        title: "Four ways to spoil a photo",
        blocks: [t("Take a good photo and damage it. In each case, ask yourself whether you could still find the defect."), visual("photo-quality")],
      },
      {
        title: "Light: the most important choice",
        blocks: [
          t("A defect becomes visible through **contrast**, the difference between it and what surrounds it. The direction of the light decides how much contrast there is."),
          { kind: "table", head: ["Light", "How it works", "Good for"], rows: [["From the front, soft", "Even light, few shadows", "Colours, prints, missing parts"], ["From a low angle", "Every bump and dent throws a shadow", "Scratches, dents, raised edges"], ["From behind", "The part becomes a dark shape", "Outlines, holes, length"]] },
          visual("lighting"),
          t("Keep out daylight if you can. The sun moves and clouds pass, and the photos change with them. A simple cover over the camera often does more than a more expensive camera."),
        ],
      },
      {
        title: "Exposure and movement",
        blocks: [
          t("A camera needs a short moment to take a photo. This moment is called the **exposure time**. If the part moves during it, its picture is smeared, like a photo of a passing car. The smear is called **motion blur**."),
          { kind: "formula", name: "Blur", plain: "speed of the belt × exposure time", where: [["", "This is how far the part moves while the photo is being taken."]] },
          { kind: "example", title: "Is this photo sharp?", steps: [
              "The belt moves 500 mm every second. The camera takes 2 milliseconds (0.002 seconds) to take one photo.",
              "In that time the part moves 500 × 0.002 = 1 mm. So everything in the photo is smeared by 1 mm.",
              "In this photo, each pixel shows 0.1 mm of the part. A 1 mm smear covers 1 ÷ 0.1 = 10 pixels, so a thin scratch gets lost in it.",
              "Now make the photo 20 times quicker: 0.1 milliseconds (0.0001 seconds). The part moves only 500 × 0.0001 = 0.05 mm, which is half a pixel.",
            ], answer: "At 2 milliseconds the photo is blurred. At 0.1 milliseconds it's sharp." },
          visual("motion-blur"),
          t("A good rule is to keep the smear below one pixel. That tells you the longest exposure you can use:"),
          { kind: "formula", name: "Longest exposure time", top: "width of one pixel on the part", bottom: "speed of the belt" },
          { kind: "example", title: "For the belt above", steps: ["One pixel shows 0.1 mm, and the belt moves 500 mm a second.", "0.1 ÷ 500 = 0.0002 seconds"], answer: "At most 0.2 milliseconds." },
          t("A shorter exposure collects less light, so the photo gets darker. That's why fast lines need strong lamps, often ones that flash together with the camera."),
          t("The type of camera matters too. Many simple cameras read the photo line by line (**rolling shutter**), so a fast part comes out slanted, however short the exposure is. For moving parts, choose a camera that takes the whole photo at once (**global shutter**)."),
        ],
      },
      {
        title: "Focus",
        blocks: [
          t("A lens is sharp at one distance, and nearly sharp a little before and behind it. This range is called the **depth of field**. If your parts have different heights, or lie on top of each other, some of them may fall outside it."),
          t("A smaller opening in the lens (a higher **f-number**) makes the range deeper, but lets in less light. So here, too, a strong lamp helps. Set the focus on a real part, on the line, and then lock it. A camera that focuses by itself may suddenly focus on the belt."),
        ],
      },
      {
        title: "Distance and framing",
        blocks: [
          t("Go as close as you can while the whole part still fits. Empty belt around the part costs pixels that the defect could have used. Keep the distance the same in every photo, so the defect always has about the same size."),
        ],
      },
      {
        title: "Checklist before you start",
        blocks: [
          steps("Can I see the defect clearly in the photo, without knowing where it is?", "Is the whole part in the picture, and in focus?", "Are there no pure white or pure black areas on the part?", "Is it the same camera, light and distance that the line will use?"),
        ],
      },
    ],
    mistakes: [
      ["Planning to fix bad photos on the computer later.", "Detail lost to blur or glare can't be brought back. Fix the light and the focus."],
      ["Taking beautiful photos in the office.", "Take them where the camera will stand. The model has to work there."],
    ],
    summary: ["If you can't see the defect in the photo, the model can't either.", "Good light does more than an expensive camera.", "Fast parts need a short exposure and strong light."],
    questions: [
      ask("Which light shows a fine scratch on flat metal best?", ["Light from a low angle", "The scratch's edges catch the light or throw a shadow, so it stands out."], ["Light from behind the part", "Then you only see the outline, not the surface."], ["No extra light", "The scratch needs contrast, and that comes from light."]),
      ask("The belt moves 200 mm a second and the exposure is 5 ms. How large is the blur?", ["1 mm", "200 × 0.005 = 1 mm."], ["10 mm", "5 ms is 0.005 seconds, not 0.05."], ["40 mm", "Multiply the speed by the time, in seconds."]),
      ask("Part of the photo is pure white from glare. What can you do?", ["Move the light and take it again", "In pure white areas there's no detail left to recover."], ["Make the photo darker on the computer", "White only becomes grey. The lost detail doesn't come back."], ["Label it carefully", "You can't label what can't be seen."]),
    ],
    related: ["digital-images", "image-size", "dataset"],
  },
  {
    id: "labelling",
    definition: "A label is the right answer for a photo: a box around each defect and the name of its class. For the model, the labels are the truth, whether they are right or wrong.",
    goals: ["Read a label as numbers", "Draw boxes that teach the right thing", "Predict what each labelling mistake does to the model"],
    sections: [
      {
        title: "What a label stores",
        blocks: [
          t("A box looks like a drawing, but it's stored as five numbers: the class, the centre of the box (across and down), its width and its height. The last four are given as shares of the photo, from 0 to 1. So a label stays right when the photo is made larger or smaller."),
          { kind: "formula", name: "Centre across", top: "(left edge + right edge) ÷ 2", bottom: "width of the photo" },
          { kind: "example", title: "From pixels to a label", steps: ["The photo is 1920 × 1080 pixels. The box runs from 480 to 672 across and from 270 to 378 down.", "Centre across: (480 + 672) ÷ 2 ÷ 1920 = 0.30", "Centre down: (270 + 378) ÷ 2 ÷ 1080 = 0.30", "Width: 192 ÷ 1920 = 0.10. Height: 108 ÷ 1080 = 0.10."], answer: "With class 0, the label is: 0  0.30  0.30  0.10  0.10" },
          visual("box-numbers"),
        ],
      },
      {
        title: "How to draw a good box",
        blocks: [
          steps("**Tight.** The box touches the defect on all four sides, with no wide border.", "**Complete.** The whole defect is inside. Nothing is cut off.", "**Every one.** All defects in the photo get a box, also the small ones at the edge.", "**The same way every time.** Same names, same rules, whoever does the labelling."),
          t("Consistency is harder than it sounds. Is a tiny scratch a defect? Decide once, write it down with example photos, and let everyone follow it."),
        ],
      },
      {
        title: "What mistakes teach",
        blocks: [
          { kind: "table", head: ["Mistake", "What the model learns"], rows: [["Box too large", "The background belongs to the defect"], ["Box too small", "Only a piece of it matters"], ["A defect without a box", "This is what a good part looks like"], ["Wrong class name", "Two kinds of defects are the same"]] },
          visual("box-quality"),
          t("The missing box is the worst one. While training, the model may find that defect, and is then told it was wrong. It's punished for the right answer."),
        ],
      },
      {
        title: "Good parts are examples too",
        blocks: [
          t("A photo without any defect also teaches something: here, nothing should be marked. Without such photos, a model sees too many defects and raises false alarms."),
          vision("When a photo has no defect, mark it as good. Then Vision-M knows that you've looked at it, and uses it as an example of a good part."),
        ],
      },
      {
        title: "Checking the work",
        blocks: [
          t("People get tired and miss things. Look through a part of the labels again on another day, or ask a second person to label the same twenty photos. Where the two of you disagree, your rule isn't clear enough."),
        ],
      },
    ],
    mistakes: [
      ["Labelling quickly now and checking later.", "A few hundred careful boxes teach more than a thousand careless ones."],
      ["Giving a defect a new name in the middle.", "“Bad head” and “bent head” become two classes for the model. Choose the names before you start."],
    ],
    summary: ["A label is a class and a box, stored as five numbers.", "Draw tight, complete boxes, label every defect, and always do it the same way.", "A forgotten defect teaches the model that it's normal."],
    questions: [
      ask("A box runs from 100 to 300 across, in a photo 1000 pixels wide. What is its centre as a share?", ["0.20", "The middle is at 200, and 200 ÷ 1000 = 0.20."], ["0.30", "That's the right edge. The centre lies halfway between 100 and 300."], ["200", "That's in pixels. Divide by the width of the photo."]),
      ask("You forgot to label a scratch in a training photo. What does the model learn from it?", ["Such a scratch is normal", "Everything without a box counts as background."], ["Nothing, it's simply skipped", "It isn't skipped. Finding it is counted as a mistake."], ["That it should ask you", "A model can't ask. It takes your labels as the truth."]),
      ask("Why are the numbers in a label shares and not pixels?", ["So the label still fits when the photo is resized", "Half of the width stays half of the width, whatever the size."], ["Because shares are more accurate", "They aren't more accurate, only independent of the size."], ["To hide the size of the photo", "The size is no secret. Shares are simply more practical."]),
    ],
    related: ["object-detection", "iou", "dataset"],
  },
  {
    id: "data-split",
    definition: "Before training, the labelled photos are divided into three groups that never mix: training photos to learn from, validation photos to check progress, and test photos for the final exam.",
    goals: ["Explain the job of each group", "Work out how many photos go into each", "Recognise data leakage"],
    sections: [
      {
        title: "Textbook, practice test, final exam",
        blocks: [
          terms(["Training photos", "The textbook. The model learns from these, over and over."], ["Validation photos", "The practice test after every epoch. The model doesn't learn from them, but we use them to choose the best version."], ["Test photos", "The final exam. They are used at the very end."]),
          t("If you gave students the exam questions to study from, they'd all get full marks, and you'd know nothing about them. It's the same with a model that is tested on its own training photos."),
        ],
      },
      {
        title: "Why not just two groups?",
        blocks: [
          t("The validation photos aren't completely neutral. We pick the version of the model, and often the settings, that do best on **them**. A little luck gets picked as well, so that score tends to be slightly too good. The test photos had no part in any decision, and that makes their score honest."),
        ],
      },
      {
        title: "How large should each group be?",
        blocks: [
          t("Most photos go into training, because that's where the learning happens. The other two must still be large enough to give a steady score."),
          { kind: "formula", name: "Photos in a group", plain: "all photos × share of the group" },
          { kind: "example", title: "300 photos, shared 70 / 20 / 10", steps: ["Training: 300 × 0.70 = 210", "Validation: 300 × 0.20 = 60", "Test: 300 × 0.10 = 30"], answer: "With 30 test photos, each one is worth 3.3% of the exam. One lucky guess already changes the result." },
          visual("split"),
          t("The photos are divided by chance. Check afterwards that each kind of defect is in all three groups. With a rare defect, chance alone may leave the exam without a single “no head”."),
          vision("The split is made for you, by chance: roughly 7 in 10 of your photos are for training, 2 in 10 for validation and 1 in 10 for the test. The score you see after a training comes from the validation photos. The test photos are for you to check the finished model."),
        ],
      },
      {
        title: "Data leakage: when the exam leaks",
        blocks: [
          t("**Leakage** means that something from the test photos was already in the training photos. The score looks wonderful, and then the model disappoints on the line. It happens easily:"),
          list("The same part was photographed five times, and the photos ended up in different groups.", "Flipped or brighter copies were made first, and only then divided. A copy of a test photo is now in training.", "Someone looked at the test results and changed the settings again and again until they were good."),
          t("The cure: divide first and make copies later. Every copy stays in the group of its original, and so do all photos of one part."),
        ],
      },
    ],
    mistakes: [
      ["Testing on training photos because there are so few.", "Keep at least a small group apart, even if it hurts. Without it, you can't know anything about new parts."],
      ["Comparing two models on different test photos.", "One exam may be easier than the other. Use the same test photos for both."],
    ],
    summary: ["Training photos teach, validation photos guide, test photos judge.", "The groups must never share photos, or copies of them.", "A small test group gives a shaky score."],
    questions: [
      ask("You have 200 photos and share them 70 / 20 / 10. How many are for the test?", ["20", "200 × 0.10 = 20."], ["40", "That's the validation group: 200 × 0.20."], ["140", "That's the training group: 200 × 0.70."]),
      ask("What are validation photos for?", ["Checking progress during training", "After every epoch they show whether the model is getting better."], ["Learning from", "Only the training photos are for learning."], ["Showing to the customer", "For an honest result, you'd show the test score."]),
      ask("A model scores 99% on its test, but does badly on the line. What do you check first?", ["Whether test photos, or copies of them, were in training", "That's leakage, and it makes the score far too good."], ["Whether the epochs were too few", "Too few epochs would give a low test score as well."], ["Whether the test had too many photos", "More test photos make the score more reliable."]),
    ],
    related: ["dataset", "overfitting", "map"],
  },
  {
    id: "augmentation",
    definition: "Data augmentation makes extra training photos by changing the ones you have: flipping, turning, or making them brighter or darker. The label moves along with the defect.",
    goals: ["Explain why a changed copy teaches something", "Work out where a box goes when a photo is flipped", "Decide which changes make sense for your line"],
    sections: [
      {
        title: "Why copies help",
        blocks: [
          t("To a computer, a flipped photo is a completely different table of numbers. For you, it's still the same defect. By showing both with the same answer, you teach the model that the change **doesn't matter**. It learns to look at the defect instead of its position or the brightness."),
          t("It also makes learning by heart harder, because the same photo doesn't always look the same. This makes it a good remedy against overfitting."),
        ],
      },
      {
        title: "The label must move too",
        blocks: [
          t("If the photo is flipped and the box isn't, the box points at the wrong place. For a left-right flip, the sum is short:"),
          { kind: "formula", name: "New centre across", plain: "1 − old centre across" },
          { kind: "example", title: "Flipping a label", steps: ["The box has its centre at 0.30 across and 0.40 down.", "It is flipped left to right: 1 − 0.30 = 0.70", "The position down stays at 0.40, and the box keeps its width and height."], answer: "The new centre is at 0.70 across and 0.40 down." },
          t("Turning is less tidy. The box must stay upright, so a new one is drawn around the turned defect, and it's a little larger than needed. After a small turn this hardly matters. After a large one, the box can hold a lot of background."),
        ],
      },
      {
        title: "Which changes make sense?",
        blocks: [
          t("Ask one question about every copy: **could my camera ever take this photo?** If not, the copy teaches something that never happens."),
          visual("augment"),
          { kind: "table", head: ["Change", "Useful when", "Careful when"], rows: [["Flip", "Left and right look alike", "There's text, or left and right mean something"], ["Turn", "Parts lie at any angle", "Parts always stand the same way"], ["Brighter, darker", "Light changes a little", "The defect is a small change of colour"], ["Blur", "The line sometimes shakes", "The defect is a fine crack"]] },
        ],
      },
      {
        title: "How far does it go?",
        blocks: [
          { kind: "example", title: "Counting the photos", steps: ["You have 100 training photos and make 3 copies of each.", "100 + 100 × 3 = 400"], answer: "400 training photos, but still only 100 different parts." },
          t("That last point is the limit. Copies add new **views**, not new **defects**. If no photo shows a deep crack, no copy will show one either. New real photos are always worth more."),
          t("There are two ways to do it. Copies can be made once, before training, or the photos can be changed a little differently in every epoch while the model trains. Many tools do both."),
          vision("Vision-M can make the copies for you after labelling, and moves the boxes along. Each copy stays in the same group as its original, so the model is never tested on a copy of a photo it learned from."),
        ],
      },
    ],
    mistakes: [
      ["Using every possible change, as strong as possible.", "Only keep changes that could really happen on your line."],
      ["Making copies before dividing the photos.", "Divide first. Otherwise a copy of a test photo can end up in training."],
    ],
    summary: ["A changed copy teaches the model what doesn't matter.", "The label moves with the photo.", "Copies help, but they don't replace new photos."],
    questions: [
      ask("A box has its centre at 0.25 across. Where is it after a left-right flip?", ["0.75", "1 − 0.25 = 0.75."], ["0.25", "That's only right for a box in the middle, at 0.5."], ["0.50", "The flip mirrors it to the other side, not to the middle."]),
      ask("The defect is a print that reads the wrong way round. Which change is dangerous?", ["Flipping", "It would turn a correct print into a wrong one, with the wrong label."], ["Slightly brighter", "The print stays readable, so the label stays right."], ["Slightly darker", "The print stays readable, so the label stays right."]),
      ask("You have 80 photos and make 2 copies of each. How many different parts does the model see?", ["80", "The copies show the same parts again, a little changed."], ["240", "That's the number of photos, not of parts."], ["160", "That's only the number of copies."]),
    ],
    related: ["overfitting", "dataset", "data-split"],
  },
];
