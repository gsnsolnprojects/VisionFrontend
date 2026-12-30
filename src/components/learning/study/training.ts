import { ask, list, steps, t, terms, vision, visual, type Study } from "./types";

export const TRAINING: Study[] = [
  {
    id: "training",
    definition: "Training is a loop: the model guesses, its mistake is measured, and its weights are changed a little so that the next guess is better. This happens thousands of times.",
    goals: ["Describe the four steps of the training loop", "Work out one correction by hand", "Explain what happens at the end of an epoch"],
    sections: [
      {
        title: "The loop",
        blocks: [
          t("You learned to throw a ball into a basket like this: throw, see how far off you were, adjust, throw again. Nobody gave you a formula for your arm. A model learns the same way. What it adjusts are its weights, millions of them."),
          { kind: "flow", steps: [["Guess", "The photos pass through the layers, and boxes come out"], ["Measure", "The boxes are compared with your labels. The size of the mistake is the loss"], ["Trace back", "For each weight, work out which way it should change"], ["Correct", "Change every weight a tiny bit"]], loop: "Repeat with the next photos" },
          t("In textbooks, these steps are called the **forward pass**, the **loss**, the **backward pass** (or backpropagation) and the **update**."),
        ],
      },
      {
        title: "Which way should a weight change?",
        blocks: [
          t("Imagine standing on a hill in thick fog, and you want to get down to the valley. You can't see it, but you can feel the slope under your feet. So you take a small step downhill, feel again, and take another. This is **gradient descent**. The height is the loss, and the slope is called the **gradient**."),
          { kind: "formula", name: "New weight", plain: "old weight − learning rate × gradient", where: [["gradient", "how steeply the loss rises when the weight grows"], ["learning rate", "how long your steps are"]] },
          { kind: "example", title: "One correction, by hand", steps: ["A tiny model has one weight, w = 4, and its loss is w × w = 16.", "The slope of w × w is 2 × w, so the gradient is 8.", "With a learning rate of 0.1: 4 − 0.1 × 8 = 3.2", "The new loss is 3.2 × 3.2 = 10.24."], answer: "The loss fell from 16 to 10.24, with a single step." },
          visual("descent"),
        ],
      },
      {
        title: "Backpropagation: sharing out the blame",
        blocks: [
          t("With one weight, the slope is easy. With millions, the computer starts at the mistake and goes backwards through the layers. At each one it asks how much each weight contributed. Weights that were largely responsible are changed more, the others hardly at all."),
          t("This needs a huge number of multiplications, but they can be done at the same time. That's exactly what a graphics card (**GPU**) is built for, and why training runs on one."),
        ],
      },
      {
        title: "After every epoch",
        blocks: [
          steps("All training photos have been used once. That's one epoch.", "The model takes a practice test on the validation photos. It doesn't learn from them.", "If the score is the best so far, this version is saved.", "The next epoch begins."),
          vision("While it trains, Vision-M shows you the epoch it's in and the model's current score on the validation photos. At the end you get the version that did best on them, even if a later one was weaker."),
        ],
      },
    ],
    mistakes: [
      ["Worrying when the loss jumps up for a moment.", "Small jumps are normal. Look at the direction over many epochs."],
      ["Thinking the model looks up its training photos later.", "The photos aren't kept in the model. Only the weights are."],
    ],
    summary: ["Training repeats four steps: guess, measure, trace back, correct.", "The gradient tells which way to change a weight, the learning rate how far.", "The best version on the validation photos is the one you keep."],
    questions: [
      ask("A weight is 2, the gradient is 5 and the learning rate is 0.1. What is the new weight?", ["1.5", "2 − 0.1 × 5 = 1.5."], ["2.5", "We go downhill, so the step is taken away, not added."], ["−3", "You forgot the learning rate: take away 0.1 × 5, not 5."]),
      ask("In which order does one round of training go?", ["Guess, measure, trace back, correct", "First the mistake must exist and be measured. Then it can be corrected."], ["Correct, guess, measure, trace back", "Without a measured mistake, there's nothing to correct."], ["Measure, correct, guess, trace back", "It needs a guess before anything can be measured."]),
      ask("Why is a GPU used for training?", ["It does very many simple sums at the same time", "Training is made of millions of multiplications that don't have to wait for each other."], ["It takes sharper photos", "A GPU doesn't take photos. It calculates."], ["It labels the photos", "People make the labels."]),
    ],
    related: ["loss", "learning-rate", "epochs"],
  },
  {
    id: "loss",
    definition: "The loss is one number that says how wrong the model still is. Training does nothing else than try to make it smaller.",
    goals: ["Explain what goes into the loss of a detection model", "Work out the loss of a single answer", "Read a loss curve like an engineer"],
    sections: [
      {
        title: "Why one number?",
        blocks: [
          t("“That was quite bad” doesn't help a computer. It needs a number that gets smaller with every improvement, however tiny. The loss is made for exactly this: 0 would be perfect, and more is worse."),
          t("The size of the number has no meaning on its own. A loss of 1.2 isn't “good” or “bad”. What tells you something is whether it **falls**."),
        ],
      },
      {
        title: "Being wrong and very sure",
        blocks: [
          t("For the class, the model gives a probability. The loss depends on how much of it went to the **right** answer. A common formula uses the logarithm:"),
          { kind: "formula", name: "Loss", plain: "−ln(probability of the right answer)", where: [["ln", "the natural logarithm, a key on most calculators"]] },
          { kind: "table", head: ["Probability for the right answer", "Loss", "In words"], rows: [["0.90", "0.11", "Right and fairly sure"], ["0.50", "0.69", "Can't decide"], ["0.10", "2.30", "Sure of the wrong thing"]] },
          t("See how quickly it grows: being sure and wrong costs about twenty times as much as being sure and right. So the model learns to be careful as well as correct."),
        ],
      },
      {
        title: "Three parts for detection",
        blocks: [
          t("A detection has to get several things right, so its loss is a sum of several parts. In many YOLO models, there are three (some newer ones leave out the last):"),
          terms(["Class loss", "Was the name right?"], ["Box loss", "How well does the box cover the label?"], ["Edge loss (DFL)", "How precisely are the four edges of the box placed?"]),
          { kind: "formula", name: "Loss", plain: "class loss + box loss + edge loss" },
          t("Each part is given a weight, so that none of them drowns the others."),
        ],
      },
      {
        title: "Reading the curves",
        blocks: [
          t("Drawn over the epochs, the loss becomes a curve. There are two: one for the training photos and one for the validation photos. Together they tell you how the training is going."),
          visual("loss-curves"),
          { kind: "table", head: ["What you see", "What it means", "What to do"], rows: [["Both fall", "It's still learning", "Let it go on"], ["Both flat", "It has learned what it can from these photos", "Look at the score. If it isn't good enough, add better photos"], ["Training falls, validation rises", "It's learning by heart", "Use the best version, add variety"], ["Both jump or grow", "The steps are too big", "Lower the learning rate"]] },
        ],
      },
    ],
    mistakes: [
      ["Comparing the loss of two different models or datasets.", "The numbers aren't on the same scale. Compare scores such as mAP50 on the same test photos."],
      ["Looking only at the training loss.", "It nearly always falls. The validation loss tells you whether that's worth anything."],
    ],
    summary: ["The loss measures how wrong the model is. Lower is better.", "Being sure and wrong costs the most.", "Watch both curves: when validation loss rises, the model is learning by heart."],
    questions: [
      ask("Which answer has the highest loss? The part is bad.", ["“Bad: 10%”", "Only 10% went to the right answer, so the loss is about 2.3."], ["“Bad: 50%”", "The loss is about 0.7. Less sure of the wrong thing costs less."], ["“Bad: 90%”", "That's nearly right. The loss is only about 0.1."]),
      ask("The training loss falls, but the validation loss has been rising for 30 epochs. What is happening?", ["Overfitting", "It gets better on photos it knows, and worse on new ones."], ["Underfitting", "Then both losses would still be high."], ["The training is going well", "Only the training photos get better, and those aren't the goal."]),
      ask("Your loss is 0.8, a friend's is 1.4, with other photos. Whose model is better?", ["You can't tell from this", "Losses from different datasets aren't comparable. Use the same test."], ["Yours, because 0.8 is lower", "Only within one training does lower mean better."], ["Theirs, because 1.4 is higher", "Higher is never better, but here the two can't be compared at all."]),
    ],
    related: ["training", "overfitting", "map"],
  },
  {
    id: "training-settings",
    definition: "Training parameters are the choices you make before training starts. The model can't learn them by itself. In textbooks they're called hyperparameters.",
    goals: ["Tell parameters you choose from weights the model learns", "Name the five settings and what each one trades", "Change settings in a way that teaches you something"],
    sections: [
      {
        title: "Two kinds of numbers",
        blocks: [
          t("The word “parameter” is used for two different things, which confuses many beginners."),
          { kind: "table", head: ["", "Weights", "Settings"], rows: [["Who decides?", "The model, by training", "You, before training"], ["How many?", "Millions", "A handful"], ["Example", "0.0371 somewhere in layer 12", "50 epochs"], ["Textbook name", "Parameters", "Hyperparameters"]] },
          t("Think of baking. The settings are the oven's temperature and time. The weights are what happens inside the cake."),
        ],
      },
      {
        title: "The five settings",
        blocks: [
          { kind: "table", head: ["Setting", "Too little", "Too much", "Usual start"], rows: [["Model size", "Misses difficult defects", "Slow, needs more photos", "Nano"], ["Epochs", "Hasn't learned enough", "Learns by heart, wastes time", "50"], ["Batch size", "Jumpy corrections", "Few corrections, memory full", "8"], ["Image size", "Small defects vanish", "Slow, memory full", "640"], ["Learning rate", "Learns very slowly", "Jumps past the answer", "0.002"]] },
          t("Each has its own page with the details."),
        ],
      },
      {
        title: "They affect each other",
        blocks: [
          t("A graphics card has a fixed amount of memory. Large photos and large batches compete for it. Vision-M uses this simple rule:"),
          { kind: "formula", name: "Fits in memory if", plain: "batch size × (image size ÷ 640)² is at most 32" },
          { kind: "example", title: "Will batch 16 fit at image size 1280?", steps: ["1280 ÷ 640 = 2, and 2² = 4", "16 × 4 = 64", "64 is more than 32, so it doesn't fit. Try batch 8: 8 × 4 = 32."], answer: "Batch 8 just fits." },
          visual("memory"),
          t("Batch size and epochs are linked too. A larger batch means fewer corrections in each epoch, so it may need more epochs to learn the same."),
        ],
      },
      {
        title: "Changing them the right way",
        blocks: [
          steps("Train once with the suggested settings. This is your **baseline**.", "Look at the mistakes. Do they come from small defects, too few photos or bad labels?", "Change **one** setting that fits the problem, and train again.", "Compare both on the same test photos, and write down what you found."),
          t("If you change three things at once and the score goes up, you don't know why. And most of the time, better photos bring more than any setting."),
          vision("Vision-M looks at your number of photos and the size of your defects, and tells you beside each setting whether it fits."),
        ],
      },
    ],
    mistakes: [
      ["Turning every setting to its maximum.", "More isn't better. Each setting has a middle range that works."],
      ["Changing settings when the labels are the problem.", "Look at the wrong answers first. No setting repairs a wrong label."],
    ],
    summary: ["You choose the settings, the model finds the weights.", "Start with the suggested values and change one thing at a time.", "Batch size and image size share the same memory."],
    questions: [
      ask("Which of these does the model find by itself?", ["Its weights", "That's what training is for."], ["The number of epochs", "You choose that before the start."], ["The learning rate", "You choose that before the start."]),
      ask("Does batch 32 fit at image size 960? The rule: batch × (image size ÷ 640)² is at most 32.", ["No, that gives 72", "960 ÷ 640 = 1.5, and 1.5² = 2.25. 32 × 2.25 = 72."], ["Yes, that gives 32", "That's only right at image size 640."], ["Yes, that gives 21", "You divided. A larger photo needs more memory, so multiply."]),
      ask("You changed the epochs, the batch and the image size together, and the score rose. What do you know?", ["That something helped, but not what", "Change one thing at a time to find out."], ["That more epochs always help", "It could have been the image size, or the batch."], ["That all three helped", "Perhaps one helped a lot and another did harm."]),
    ],
    related: ["epochs", "batch-size", "learning-rate"],
  },
  {
    id: "epochs",
    definition: "One epoch is one complete pass over all the training photos. If you train for 50 epochs, the model sees every photo 50 times.",
    goals: ["Work out how many corrections a training makes", "Read from the curves when to stop", "Choose a sensible number for your dataset"],
    sections: [
      {
        title: "Reading the book again",
        blocks: [
          t("Nobody remembers a whole textbook after reading it once. On the second reading you notice more, and by the fifth you know it well. By the fiftieth, you could recite it, but you wouldn't understand more. You'd just know the pages by heart."),
          t("A model goes the same way. In the first epochs it learns a lot, then less and less. At some point it only gets better at **these** photos."),
        ],
      },
      {
        title: "Epochs, batches and corrections",
        blocks: [
          t("The photos don't go in all at once, but in small groups called batches. After every batch, the model corrects itself once. This is called an **iteration**, or a step."),
          { kind: "formula", name: "Corrections in one epoch", top: "training photos", bottom: "batch size", where: [["", "Rounded up: a last, smaller batch counts too."]] },
          { kind: "formula", name: "Corrections in all", plain: "corrections in one epoch × epochs" },
          { kind: "example", title: "A typical training", steps: ["320 training photos, batch size 8: 320 ÷ 8 = 40 corrections in one epoch.", "50 epochs: 40 × 50 = 2,000"], answer: "The model corrects itself 2,000 times." },
          visual("updates"),
        ],
      },
      {
        title: "When is it enough?",
        blocks: [
          t("The validation photos tell you. As long as the model still improves on them, more epochs help. When their loss stops falling, or starts to rise, the useful part is over."),
          visual("loss-curves"),
          t("Many tools can stop by themselves when nothing has improved for a while. This is called **early stopping**. Another safe way is to keep the best version seen so far, whatever comes after it."),
        ],
      },
      {
        title: "Choosing the number",
        blocks: [
          { kind: "table", head: ["Training photos", "Usual range"], rows: [["Below 150", "50 to 80"], ["150 to 500", "50 to 100"], ["500 to 1,500", "40 to 80"], ["More than 1,500", "30 to 60"]] },
          t("More photos need fewer epochs, because each epoch already contains more corrections. But very few photos don't call for hundreds of epochs either: the model would only learn them by heart."),
          vision("Vision-M starts at 50 epochs and allows 1 to 200. It keeps the version that did best on the validation photos, so a few epochs too many cost time but don't ruin your model."),
        ],
      },
    ],
    mistakes: [
      ["Doubling the epochs whenever the score is poor.", "First check whether the validation loss was still falling at the end. If not, more epochs won't help."],
      ["Mixing up epochs and batches.", "A batch is a small group of photos. An epoch is all of them, once."],
    ],
    summary: ["One epoch is one pass over all training photos.", "Corrections = photos ÷ batch size × epochs.", "Stop when the validation photos no longer get better."],
    questions: [
      ask("400 training photos, batch size 16, 20 epochs. How many corrections?", ["500", "400 ÷ 16 = 25 in one epoch, and 25 × 20 = 500."], ["8,000", "That's photos × epochs. Divide by the batch size as well."], ["25", "That's one epoch. There are 20 of them."]),
      ask("The training ends, and the validation loss was still falling clearly. What do you do?", ["Train again with more epochs", "It was still learning useful things when it stopped."], ["Train again with fewer epochs", "It wasn't finished yet."], ["Remove photos", "Fewer photos would make it worse."]),
      ask("Why do we keep the best version and not the last one?", ["The last epochs may only have taught it by heart", "The best version on the validation photos copes best with new photos."], ["The last version is always broken", "It isn't broken, just sometimes weaker on new photos."], ["The best version is smaller", "All versions have the same size."]),
    ],
    related: ["overfitting", "batch-size", "loss"],
  },
  {
    id: "overfitting",
    definition: "A model overfits when it learns its training photos by heart instead of what the defect looks like. It then does very well on photos it knows, and badly on new ones.",
    goals: ["Tell overfitting from underfitting", "Spot both in the curves and scores", "Know the remedies for each"],
    sections: [
      {
        title: "Knowing by heart isn't understanding",
        blocks: [
          t("One student learns last year's exam answers by heart. Another understands the subject. With last year's paper, the first may even score higher. With new questions, only the second one passes."),
          { kind: "table", head: ["", "Underfitting", "Good fit", "Overfitting"], rows: [["Training photos", "Poor", "Good", "Nearly perfect"], ["New photos", "Poor", "Almost as good", "Clearly worse"], ["In short", "Learned too little", "Understood", "Learned by heart"]] },
        ],
      },
      {
        title: "Seeing it in the curves",
        blocks: [
          t("The sign is a **gap**. On the training photos the model keeps getting better, on the validation photos it doesn't."),
          visual("loss-curves"),
          { kind: "formula", name: "Gap", plain: "score on training photos − score on validation photos" },
          { kind: "example", title: "Two models", steps: ["Model A: 97% on training photos, 71% on validation photos. The gap is 26.", "Model B: 86% on training photos, 83% on validation photos. The gap is 3."], answer: "Model B is the better one, although A looks better on its own photos." },
        ],
      },
      {
        title: "Why it happens",
        blocks: [
          t("A model has millions of weights. That's plenty of room to store small details of a few hundred photos: this stain on the belt, that shadow in the corner. If such details happen to go together with “bad”, the model uses them. On new photos the stain is gone, and so is the clue."),
          t("The risk grows with **few photos**, **similar photos**, a **large model** and **many epochs**."),
        ],
      },
      {
        title: "What helps",
        blocks: [
          { kind: "table", head: ["Against overfitting", "Against underfitting"], rows: [["More photos, with more variety", "More epochs"], ["Changed copies (augmentation)", "A larger model"], ["Fewer epochs, or keep the best version", "A larger image size, if defects are small"], ["A smaller model", "Better, clearer labels"]] },
          t("Start at the top. New, varied photos are the strongest remedy, because there's simply more to know than the model could learn by heart."),
          vision("In Vision-M, the best version on the validation photos is kept. That limits the damage from too many epochs, but it can't replace missing variety in the photos."),
        ],
      },
    ],
    mistakes: [
      ["Being happy about 99% on the training photos.", "That number says little. Look at photos the model hasn't seen."],
      ["Fighting overfitting with more epochs.", "That makes it worse. Add variety, or stop earlier."],
    ],
    summary: ["Overfitting is learning by heart. Underfitting is learning too little.", "The sign of overfitting is a growing gap between known and new photos.", "The best remedy is more varied photos."],
    questions: [
      ask("60% on training photos, 58% on validation photos. What is it?", ["Underfitting", "It's weak on both, so it hasn't learned enough yet."], ["Overfitting", "Then it would be much better on the training photos."], ["A good fit", "The gap is small, but 60% on known photos is poor."]),
      ask("Which remedy fits overfitting best?", ["More varied photos", "They give the model more to understand and less to learn by heart."], ["More epochs", "It would learn the same photos even more by heart."], ["A larger model", "It has even more room to store details."]),
      ask("Why is a small dataset risky?", ["The model can easily learn it by heart", "Millions of weights have more than enough room for the details of a few photos."], ["The training takes too long", "It's shorter with fewer photos."], ["The photos become blurred", "The number of photos doesn't change their quality."]),
    ],
    related: ["epochs", "augmentation", "data-split"],
  },
  {
    id: "batch-size",
    definition: "The batch size is the number of photos the model looks at before it corrects itself once.",
    goals: ["Explain why photos are studied in groups", "Weigh up small and large batches", "Choose a batch size that fits your photos and the memory"],
    sections: [
      {
        title: "When should the teacher correct you?",
        blocks: [
          t("A teacher could correct you after every single question. You'd change your mind all the time, also because of one strange question. Or the teacher could wait until the end of the book. Then you'd get one very balanced correction, but far too late. Something in between works best."),
          t("The model gets its photos in groups for the same reason. It looks at a whole **batch**, takes the average of all the mistakes and makes one correction."),
        ],
      },
      {
        title: "Average out the noise",
        blocks: [
          t("Each photo pulls the weights in a slightly different direction, and one odd photo pulls the wrong way. The average of several photos points more reliably in the right direction. How much more reliably follows a well-known rule:"),
          { kind: "formula", name: "Random error of the direction", plain: "gets smaller with √(batch size)" },
          { kind: "example", title: "From batch 4 to batch 16", steps: ["The batch is 16 ÷ 4 = 4 times as large.", "√4 = 2"], answer: "The random error is only half as large. Four times the photos, but just twice the benefit." },
          t("So larger batches pay off less and less."),
        ],
      },
      {
        title: "Fewer corrections in return",
        blocks: [
          t("With the same photos, a larger batch leaves fewer corrections in each epoch. Try it:"),
          visual("updates"),
          { kind: "table", head: ["", "Small batch (4)", "Large batch (32)"], rows: [["Corrections in an epoch", "Many", "Few"], ["Each correction", "Jumpy", "Steady"], ["Memory needed", "Little", "Much"], ["Fits best with", "Few photos, large image size", "Many photos"]] },
        ],
      },
      {
        title: "Choosing it",
        blocks: [
          steps("Start with 8, or 16 if you have a few hundred photos or more.", "Check that there are at least about 10 corrections in one epoch.", "Check the memory: batch size × (image size ÷ 640)² may be at most 32."),
          { kind: "example", title: "120 training photos", steps: ["Batch 16: 120 ÷ 16 = 7.5, so 8 corrections. That's few.", "Batch 8: 120 ÷ 8 = 15 corrections."], answer: "Batch 8 fits better here." },
          t("The numbers are usually 4, 8, 16 or 32, because computers handle such sizes well. It isn't a law of nature."),
          vision("Vision-M starts at 8 and offers 4, 8, 16 and 32. It warns you when a batch won't fit, or leaves too few corrections."),
        ],
      },
    ],
    mistakes: [
      ["Choosing the largest batch that fits.", "With few photos, that leaves only a handful of corrections in each epoch."],
      ["Changing the batch and expecting the score to change a lot.", "Within the usual range, it mostly affects speed and memory. Photos and labels matter more."],
    ],
    summary: ["The model corrects itself once after each batch.", "Large batches are steadier but leave fewer corrections and need more memory.", "8 or 16 suits most small datasets."],
    questions: [
      ask("160 training photos and batch size 32. How many corrections in one epoch?", ["5", "160 ÷ 32 = 5. That's few, so a smaller batch would be better."], ["32", "That's the size of one batch."], ["160", "That would be batch size 1."]),
      ask("What happens to the direction of a correction when the batch is larger?", ["It becomes steadier", "The oddities of single photos average out."], ["It becomes more random", "That happens with a smaller batch."], ["It turns around", "It still points downhill, just with less jitter."]),
      ask("The memory is full. What could you do?", ["Use a smaller batch", "Fewer photos at once need less memory. A smaller image size also helps."], ["Use more epochs", "Epochs change the time, not the memory."], ["Use a lower learning rate", "It has no effect on memory."]),
    ],
    related: ["epochs", "learning-rate", "image-size"],
  },
  {
    id: "image-size",
    definition: "Before the model sees a photo, it's resized. The image size is the length of its longer side afterwards, in pixels. It decides how much of a small defect is left.",
    goals: ["Work out how many pixels your defect will have", "Explain what a larger image size costs", "Know when a better photo is the only way"],
    sections: [
      {
        title: "Reading from across the room",
        blocks: [
          t("Hold a newspaper at arm's length and you can read it. Hang it on the wall across the room, and the small print turns into grey lines. The text is still there. It just doesn't take up enough space in your eye."),
          t("Cameras often take photos that are several thousand pixels wide. Models work with a fixed, smaller size, usually 640. When the photo shrinks, everything in it shrinks too, and very small defects can melt into the background."),
        ],
      },
      {
        title: "How large is my defect for the model?",
        blocks: [
          { kind: "formula", name: "Defect in pixels", plain: "width of the defect ÷ width the camera sees × image size", where: [["", "“Width” is the longer side of the photo, because the image size belongs to that side."]] },
          { kind: "example", title: "A 3 mm chip on a 200 mm part", steps: ["The camera sees 200 mm across. The chip is 3 mm wide.", "3 ÷ 200 = 0.015, so 1.5% of the photo.", "At image size 640: 0.015 × 640 = 9.6 pixels. Too few.", "At image size 1280: 0.015 × 1280 = 19.2 pixels."], answer: "At 640 the chip nearly disappears. At 1280 the model can see it." },
          visual("defect-size"),
          t("As a rule of thumb, aim for **16 pixels or more**. Below about 12 it becomes risky."),
        ],
      },
      {
        title: "What it costs",
        blocks: [
          t("A photo has two sides. If both get longer, the number of pixels grows with the square."),
          { kind: "formula", name: "Times more pixels", plain: "(new size ÷ old size)²" },
          { kind: "example", title: "From 640 to 960", steps: ["960 ÷ 640 = 1.5", "1.5² = 2.25"], answer: "More than twice the work for the computer, in training and on the line." },
        ],
      },
      {
        title: "Two other ways",
        blocks: [
          t("In the example above, you could also bring the camera closer, so that it sees only 100 mm. The chip then has 3 ÷ 100 × 640 = 19.2 pixels at the normal size, and nothing gets slower. Or you use two cameras, each for half of the part, or cut one large photo into tiles and check each tile."),
          t("One thing doesn't work: an image size larger than the camera's own photo. Enlarging adds pixels, but no detail."),
          vision("Vision-M measures your labelled boxes and tells you how many pixels your smallest defects keep. It starts at 640, and you can choose from 320 to 1280."),
        ],
      },
    ],
    mistakes: [
      ["Always choosing the largest size.", "For large, clear defects it only costs time. 640 sees them just as well."],
      ["Forgetting the empty space around the part.", "Move the camera closer first. It's the cheapest way to get more pixels."],
    ],
    summary: ["Photos are resized before the model sees them.", "Defect in pixels = its share of the photo × image size. Aim for 16 or more.", "Twice the image size means four times the work."],
    questions: [
      ask("A 5 mm defect, a camera that sees 250 mm, image size 640. How many pixels?", ["About 13", "5 ÷ 250 = 0.02, and 0.02 × 640 = 12.8. That's on the edge."], ["About 128", "Check the share: 5 ÷ 250 is 0.02, not 0.2."], ["About 32", "That's 640 ÷ 20. The defect is 1/50 of the width."]),
      ask("From 640 to 1280: how much more work is it?", ["4 times", "Twice as wide and twice as high: 2 × 2 = 4."], ["2 times", "Both sides double, not just one."], ["The same", "More pixels always mean more sums."]),
      ask("Your camera's photo is only 640 pixels wide. What does image size 1280 bring?", ["No new detail, only more work", "The missing detail was never photographed."], ["Twice as much detail", "Enlarging doesn't create detail."], ["A faster training", "It gets slower, as there are more pixels."]),
    ],
    related: ["digital-images", "good-photos", "batch-size"],
  },
  {
    id: "learning-rate",
    definition: "The learning rate is the size of the step the model takes each time it corrects its weights.",
    goals: ["Work out steps with different learning rates", "Recognise a rate that is too high or too low", "Explain warm-up and why the rate often shrinks during training"],
    sections: [
      {
        title: "Walking down in the fog",
        blocks: [
          t("You're on a hill in the fog and want to reach the bottom of the valley. With tiny steps you'll arrive safely, but it takes all day. With huge jumps you fly over the valley and land on the other side, perhaps even higher than before. You need steps that are long enough to get on and short enough to stop at the bottom."),
          { kind: "formula", name: "New weight", plain: "old weight − learning rate × gradient" },
        ],
      },
      {
        title: "Three rates, one sum",
        blocks: [
          t("Our tiny model has a single weight w, and its loss is w × w. The best value is 0, and the gradient is 2 × w. We start at 4."),
          { kind: "table", head: ["Learning rate", "Step 1", "Step 2", "Step 3", "Result"], rows: [["0.02", "3.84", "3.69", "3.54", "Hardly moves"], ["0.3", "1.60", "0.64", "0.26", "Nearly there"], ["1.1", "−4.80", "5.76", "−6.91", "Gets worse every time"]] },
          { kind: "example", title: "The first step with 0.3", steps: ["The gradient is 2 × 4 = 8.", "0.3 × 8 = 2.4", "4 − 2.4 = 1.6"], answer: "One step takes the weight from 4 to 1.6." },
          visual("descent"),
        ],
      },
      {
        title: "Changing it on the way",
        blocks: [
          t("Good training tools don't always use the same step size."),
          terms(["Warm-up", "The first steps are extra small. At the beginning the new part of the model is still random, and large corrections would do damage."], ["Decay", "Later the steps get smaller. Close to the bottom, you want to stop exactly, not jump around it."]),
          t("Many methods, such as **Adam**, also adjust the step for every weight separately. You still give them a starting value."),
        ],
      },
      {
        title: "Choosing it",
        blocks: [
          t("Because we start from a pre-trained model, small steps are right: it's already close to a good answer."),
          { kind: "table", head: ["Learning rate", "What to expect"], rows: [["Below 0.0008", "Slow. It may need more epochs"], ["0.001 to 0.005", "The usual range"], ["Above 0.006", "It may jump past the answer"]] },
          vision("Vision-M starts at 0.002 and allows 0.0001 to 0.01. If you aren't sure, leave it. It's the last setting to change, not the first."),
        ],
      },
    ],
    mistakes: [
      ["Raising the learning rate to finish sooner.", "A model that keeps jumping past the answer never finishes. Use fewer epochs or a smaller model instead."],
      ["Copying a value from another project.", "The right value depends on the model and the method. Stay with the suggested range of your tool."],
    ],
    summary: ["The learning rate is the step size of each correction.", "Too small is slow, too large never settles.", "With a pre-trained model, small steps around 0.002 work well."],
    questions: [
      ask("The weight is 3, the gradient is 6 and the learning rate is 0.1. What is the new weight?", ["2.4", "3 − 0.1 × 6 = 2.4."], ["3.6", "The step is taken away, because we go downhill."], ["−3", "Multiply the gradient by the learning rate first."]),
      ask("The loss jumps up and down wildly and grows. What do you try?", ["A lower learning rate", "The steps are too large, so it keeps jumping past the bottom."], ["A higher learning rate", "Even larger steps would make it worse."], ["More epochs", "It would just go on jumping."]),
      ask("Why does the rate often get smaller towards the end?", ["To settle exactly at the best point", "Near the bottom, large steps would jump over it."], ["To save electricity", "A small step needs as much calculation as a large one."], ["Because there are fewer photos left", "Every epoch uses all the training photos."]),
    ],
    related: ["training", "batch-size", "loss"],
  },
  {
    id: "model-size",
    definition: "The model size says how many weights a model has. A bigger model can learn finer differences, but it is slower and needs more photos.",
    goals: ["Explain what more weights bring", "Weigh up accuracy and speed", "Choose between Nano and Small"],
    sections: [
      {
        title: "A small and a large notebook",
        blocks: [
          t("With a small notebook, you write down only what matters. With a large one, you can note many details, also unimportant ones. A model's weights are its notebook. More weights mean room for finer patterns, and more room for learning by heart."),
        ],
      },
      {
        title: "What changes with the size",
        blocks: [
          { kind: "table", head: ["", "Nano", "Small"], rows: [["Weights, roughly", "2 to 3 million", "9 to 11 million"], ["Training", "Faster", "Slower"], ["One photo on the line", "Faster", "Slower"], ["Difficult defects", "Good", "Usually a little better"], ["Photos needed", "Fewer", "More"]] },
          t("Models come in families that share the same plan. In the YOLO family, Small has as many layers as Nano, but each one is about twice as wide, so it can look for more patterns at once. There are also Medium and Large versions, which need stronger computers."),
          t("Four times the weights doesn't give four times the result. Often the score rises by only a few points."),
        ],
      },
      {
        title: "The line decides too",
        blocks: [
          t("On the line, every part has only a short time. If the model is too slow, parts pass by unchecked, and the better score is worth nothing."),
          { kind: "formula", name: "Time for one part, in milliseconds", top: "60,000", bottom: "parts per minute" },
          { kind: "example", title: "Is there enough time?", steps: ["The line runs 300 parts a minute: 60,000 ÷ 300 = 200 ms for each.", "Photo, transfer and arm together need 95 ms.", "200 − 95 = 105 ms are left for the model."], answer: "Any model that answers in clearly less than 105 ms will do." },
          visual("line-time"),
        ],
      },
      {
        title: "Choosing it",
        blocks: [
          steps("Begin with Nano. It trains quickly, so you learn quickly what's wrong with your photos.", "Improve photos and labels until the score hardly rises any more.", "Then try Small with the same photos, and compare both on the same test."),
          t("Below about 300 training photos, Small rarely beats Nano. With 1,000 or more, it's worth a try."),
          vision("In the Playground, you choose Nano or Small. Both start from a pre-trained model."),
        ],
      },
    ],
    mistakes: [
      ["Taking the bigger model to make up for few photos.", "It's the other way round: a bigger model needs more photos, or it learns them by heart."],
      ["Judging by the score alone.", "If two models are equally good, the smaller one is better. It's faster and cheaper to run."],
    ],
    summary: ["Model size is the number of weights.", "Small can find a bit more than Nano, but needs more time and photos.", "Start with Nano, and change only when the photos are good."],
    questions: [
      ask("You have 120 photos. Which model do you start with?", ["Nano", "With few photos, the smaller model does as well and trains faster."], ["Small, because it's better", "It needs more photos to show its strength."], ["It makes no difference", "Small takes longer and overfits more easily here."]),
      ask("A line makes 600 parts a minute. How long is there for each?", ["100 ms", "60,000 ÷ 600 = 100."], ["600 ms", "Divide the 60,000 milliseconds of a minute by the parts."], ["10 ms", "60,000 ÷ 600 is 100, not 10."]),
      ask("Nano scores 0.90 and Small 0.91 on the same test. Which would you use on a fast line?", ["Nano", "One point is hardly a difference, and Nano is faster."], ["Small, always take the best score", "The tiny gain may be chance, and it costs speed."], ["Neither", "Both are good scores."]),
    ],
    related: ["neural-networks", "training-settings", "inspection-line"],
  },
];
