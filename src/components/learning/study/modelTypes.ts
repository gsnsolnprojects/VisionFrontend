import { ask, list, steps, t, terms, vision, visual, type Study } from "./types";

export const TYPES: Study[] = [
  {
    id: "model-types",
    definition: "Vision models differ in the kind of answer they give: one word for the photo, boxes, exact shapes, or “this looks unusual”. The question you need answered decides which type to use.",
    goals: ["Match a factory question to the right type of AI", "Compare how much labelling work each type needs", "Explain why detection is a good place to start"],
    sections: [
      {
        title: "Same photo, four answers",
        blocks: [t("Here is one apple with two dark spots. Every type gets the same pixels. Only the form of the answer differs."), visual("answer-classification")],
      },
      {
        title: "Side by side",
        blocks: [
          { kind: "table", head: ["Type", "Question", "Work for you", "Can count or measure?"], rows: [["Classification", "Is it good or bad?", "Low: sort the photos", "No"], ["Object detection", "What is wrong, and where?", "Medium: draw boxes", "Count, and rough size"], ["Segmentation", "What is its exact shape?", "High: trace outlines", "Count and measure"], ["Anomaly detection", "Is anything unusual?", "Low: photos of good parts", "Shows where, without a name"]] },
          t("The more exact the answer, the more exact your labels must be. A box takes seconds, a careful outline can take minutes. Ask only for the detail you'll really use."),
        ],
      },
      {
        title: "How to choose",
        blocks: [
          steps("**Do you have photos of the defects?** If you have none, or the defects are always different, look at anomaly detection.", "**Is a yes or no for the whole part enough?** Then classification may do.", "**Do you need to know where it is, or how many there are?** Then use detection.", "**Do you need an exact area or shape?** Then use segmentation."),
          { kind: "example", title: "Three jobs in one factory", steps: ["Count the empty pockets in a strip of tablets: detection, because each pocket must be found.", "Report how much of a steel plate is rusted: segmentation, because an area is asked for.", "Sort oranges into two boxes: classification, because one answer for each orange is enough."], answer: "Three different types, because there are three different questions." },
        ],
      },
      {
        title: "Why we begin with detection",
        blocks: [
          t("Detection gives you the position, the kind and the number of defects, and a box is quick to draw. You can also check its answers at a glance, because you see what it is pointing at. That makes it easy to learn from."),
          vision("The Playground teaches object detection. The other three types are explained in the Introduction and aren't part of the Playground yet."),
        ],
      },
    ],
    mistakes: [
      ["Choosing the most detailed type to be safe.", "Extra detail costs labelling time and computing time. Choose the simplest type that answers your question."],
      ["Using classification for tiny defects in large photos.", "One small spot is easily lost in the whole photo. Detection learns from the spot itself."],
    ],
    summary: ["The question decides the type, not the other way round.", "Classification sorts, detection finds, segmentation measures, anomaly detection notices.", "More exact answers need more exact labels."],
    questions: [
      ask("You need the area of rust in square centimetres. Which type?", ["Segmentation", "Only an exact shape gives you an exact area."], ["Object detection", "A box also covers clean metal around the rust, so the area would be too large."], ["Classification", "It would only say “rusty”, not how much."]),
      ask("You have 5,000 photos of good parts and none of defects. Which type could you try first?", ["Anomaly detection", "It learns what normal looks like, so it can start without defect photos."], ["Object detection", "It needs examples of each defect with boxes."], ["Segmentation", "It needs traced examples of each defect."]),
      ask("Which type needs the most labelling time for each photo?", ["Segmentation", "Tracing an exact outline takes far longer than a box."], ["Classification", "Sorting a photo into a group is the quickest of all."], ["Object detection", "Boxes take some time, but much less than outlines."]),
    ],
    related: ["object-detection", "classification", "anomaly-detection"],
  },
  {
    id: "classification",
    definition: "Image classification gives one answer for the whole photo: it chooses one class from a fixed list, with a probability for each.",
    goals: ["Explain what goes in and what comes out", "Turn raw scores into probabilities with softmax", "Know when one answer for the photo isn't enough"],
    sections: [
      {
        title: "What it does",
        blocks: [
          t("Think of a postal worker who puts each letter into one of five boxes. The worker doesn't mark anything on the letter. They look at it as a whole and choose a box. Classification does the same with photos, and the boxes are called **classes**."),
          visual("answer-classification"),
        ],
      },
      {
        title: "From photo to answer",
        blocks: [
          { kind: "flow", steps: [["Photo", "All its pixels"], ["Layers", "Find edges, shapes, parts"], ["Raw scores", "One number for each class"], ["Probabilities", "Shares that add up to 100%"]] },
          t("The last step is called **softmax**. The raw scores can be any numbers, also negative ones. Softmax makes them all positive and turns them into shares of a whole. A slightly higher score becomes a clearly higher share."),
          { kind: "formula", name: "Share of a class", top: "e^(its score)", bottom: "sum of e^(score) over all classes", where: [["e", "a fixed number, about 2.718"]] },
          { kind: "example", title: "Good or bad?", steps: ["The raw scores are 1 for “good” and 3 for “bad”.", "e¹ = 2.72 and e³ = 20.09. Together that's 22.81.", "Good: 2.72 ÷ 22.81 = 0.12", "Bad: 20.09 ÷ 22.81 = 0.88"], answer: "“Bad”, with a probability of 88%." },
          visual("shares"),
        ],
      },
      {
        title: "What you prepare",
        blocks: [
          t("Labelling is simple: put each photo in the folder of its class. The classes must not overlap. If a part can have two faults at once, “scratched” and “bent” aren't good classes, because the model must choose only one."),
          t("Well-known models of this type are ResNet and EfficientNet."),
        ],
      },
      {
        title: "Where it reaches its limits",
        blocks: [
          list("It doesn't say **where** the problem is, so it's hard to check whether it looked at the right thing.", "It can't **count**. Two spots or ten, the answer is “bad”.", "A **small** defect in a large photo is easily lost, because the whole photo gets one answer.", "It must always choose from its list. A photo of a cat becomes “good” or “bad” too."),
          t("It works well when the part fills the photo and the difference is easy to see, such as sorting fruit or telling two types of screws apart."),
        ],
      },
    ],
    mistakes: [
      ["Reading 88% as “88% of the part is bad”.", "It's how strongly the model prefers this class over the others."],
      ["Taking good photos in one place and bad ones in another.", "The model may learn the background instead of the defect. Take both in the same place and the same light."],
    ],
    summary: ["Classification gives one class for the whole photo.", "Softmax turns raw scores into shares that add up to 100%.", "It's quick to label, but doesn't say where the defect is or how many there are."],
    questions: [
      ask("The model says “bad: 70%”. With two classes, what is “good”?", ["30%", "The shares always add up to 100%."], ["70%", "Then the two would add up to 140%."], ["You can't know", "You can: the shares add up to 100%."]),
      ask("Which job fits classification best?", ["Sorting mangoes into ripe and unripe", "One mango fills the photo, and one answer is enough."], ["Counting missing tablets in a strip", "Counting means finding each one. That's detection."], ["Measuring a stain", "Measuring needs the exact shape. That's segmentation."]),
      ask("All bad parts were photographed on a red table, all good ones on a white table. What could the model learn?", ["Red table means bad", "It uses whatever separates the groups. Here the table is the easiest clue."], ["Exactly what the defect looks like", "It has an easier clue, the colour of the table."], ["Nothing at all", "It will learn something, just not what you wanted."]),
    ],
    related: ["object-detection", "model-types", "neural-networks"],
  },
  {
    id: "object-detection",
    definition: "Object detection finds every object it has learned, draws a box around each one, names it and says how sure it is.",
    goals: ["Read a detection: class, box and confidence", "Describe the three parts of a detection model", "Explain why duplicate boxes appear and how they're removed"],
    sections: [
      {
        title: "Two questions at once",
        blocks: [
          t("Classification asks “what is in this photo?”. Detection asks “**what** is there, and **where**?”. There can be no object, one or a hundred, so the length of the answer isn't fixed."),
          visual("answer-detection"),
          t("Every detection has three pieces:"),
          terms(["Class", "The name of what was found, such as “no cap”."], ["Box", "Where it is: the centre, the width and the height."], ["Confidence", "How sure the model is, from 0 to 100%."]),
        ],
      },
      {
        title: "Inside a detection model",
        blocks: [
          { kind: "flow", steps: [["Backbone", "Turns the photo into maps of edges, textures and shapes"], ["Neck", "Combines coarse and fine maps, to see large and small things"], ["Head", "Gives a box, a class and a score for many places"]] },
          t("The photo is covered by grids of different sizes. Every place on a grid answers for its own area: “is there an object here, and how far away are its edges?”. A fine grid finds small defects, a coarse one finds large objects."),
          t("Models such as YOLO do all of this in a single pass. The name stands for “You Only Look Once”. That makes them fast enough for a moving line. RT-DETR is another well-known family."),
        ],
      },
      {
        title: "One defect, many boxes",
        blocks: [
          t("Places next to each other often see the same defect, and each gives its own box. Many models clean this up with **non-maximum suppression**, NMS for short:"),
          steps("Take the box with the highest confidence and keep it.", "Remove all other boxes of the same class that overlap it a lot.", "Go on with the next box that is left, until none remain."),
          visual("duplicates"),
          t("How much two boxes overlap is measured with IoU, which has its own page. Some newer models are trained to give only one box for each object, and don't need this step."),
        ],
      },
      {
        title: "What it can and can't do",
        blocks: [
          { kind: "table", head: ["Good at", "Not so good at"], rows: [["Counting separate defects", "Exact shape or area, as a box also holds background"], ["Showing where to look", "Long, thin, slanted things: the box is mostly empty"], ["Fast lines", "Kinds of defects it was never taught"]] },
          vision("This is the type you use throughout the Playground: your boxes in Labelling teach the model, and it answers with boxes of its own."),
        ],
      },
    ],
    mistakes: [
      ["Believing that no box means the part is good.", "It means the model found nothing it knows, above your confidence limit. A new kind of defect gets no box."],
      ["Drawing one large box around several defects.", "Draw one box for each defect, so the model learns what a single one looks like."],
    ],
    summary: ["Detection answers what and where, for any number of objects.", "Each detection has a class, a box and a confidence.", "The model looks at many places at once, then duplicates are removed."],
    questions: [
      ask("Which three things does a detection give you?", ["A class, a box and a confidence", "What it is, where it is and how sure the model is."], ["A class, a colour and a date", "Colour and date aren't part of the answer."], ["The exact outline of the defect", "That's segmentation. Detection gives a box."]),
      ask("Two boxes sit on the same missing cap. What should happen?", ["Keep the surer one and drop the other", "That's what non-maximum suppression does."], ["Count two defects", "There's only one cap missing, so the count would be wrong."], ["Drop both", "Then a real defect would be missed."]),
      ask("Why do detection models use grids of different sizes?", ["To find both small and large objects", "A fine grid sees small things, a coarse one sees large things."], ["To save photos", "It has nothing to do with the number of photos."], ["To label automatically", "People draw the labels. The grids belong to the model."]),
    ],
    related: ["labelling", "iou", "confidence"],
  },
  {
    id: "segmentation",
    definition: "Segmentation decides for every single pixel whether it belongs to an object. The result is a mask with the object's exact shape.",
    goals: ["Tell a mask from a box", "Work out a real area from a mask", "Know the two kinds of segmentation"],
    sections: [
      {
        title: "Colouring in, pixel by pixel",
        blocks: [
          t("Remember colouring books: you fill the shape right up to its line and not beyond. Segmentation does that for each defect. The coloured area is called a **mask**. It's a second picture of the same size, with 1 where the defect is and 0 everywhere else."),
          visual("answer-segmentation"),
        ],
      },
      {
        title: "What a mask makes possible",
        blocks: [
          t("With a mask you can measure. Count its pixels, and multiply by the real area that one pixel covers."),
          { kind: "formula", name: "Real area", plain: "pixels in the mask × (width of one pixel)²" },
          { kind: "example", title: "How large is the rust spot?", steps: ["The camera is set up so that one pixel is 0.1 mm wide.", "One pixel covers 0.1 × 0.1 = 0.01 mm².", "The mask has 12,400 pixels: 12,400 × 0.01 = 124"], answer: "The rust covers 124 mm²." },
          t("This only works when the camera's distance to the part is fixed and known. If the part moves closer, each pixel covers less of it."),
        ],
      },
      {
        title: "Two kinds",
        blocks: [
          terms(["Semantic segmentation", "Every pixel gets a class. Two spots that touch become one area. U-Net is a well-known model for this."], ["Instance segmentation", "Every object gets its own mask, so touching spots stay apart and can be counted. Mask R-CNN works this way."]),
          t("Ask yourself whether you need **how much** (semantic) or **how many and how big is each** (instance)."),
        ],
      },
      {
        title: "How good is a mask?",
        blocks: [
          t("We compare the model's mask with one drawn by a person. A common score is **Dice**. It is 1 when both are the same and 0 when they share no pixel."),
          { kind: "formula", name: "Dice", top: "2 × shared pixels", bottom: "pixels in mask A + pixels in mask B" },
          { kind: "example", title: "Comparing two masks", steps: ["Your mask has 1,000 pixels and the model's has 1,200.", "They share 900 pixels.", "2 × 900 ÷ (1,000 + 1,200) = 1,800 ÷ 2,200"], answer: "Dice = 0.82, a good match." },
        ],
      },
      {
        title: "What it costs",
        blocks: [
          t("Someone has to trace every defect along its edge, and unclear edges, like slowly fading rust, are hard to trace the same way twice. The model also has more to calculate. If a box answers your question, a box is the better choice."),
          vision("Segmentation is explained here so you know it exists. The Playground works with boxes at the moment."),
        ],
      },
    ],
    mistakes: [
      ["Using it only because the picture looks impressive.", "If nobody uses the exact area, the extra labelling work is wasted."],
      ["Measuring in millimetres without calibrating the camera.", "First photograph something of known size, to learn how many millimetres one pixel covers."],
    ],
    summary: ["Segmentation gives an exact shape instead of a box.", "Pixels in the mask × area of one pixel = real area.", "It needs much more careful labelling."],
    questions: [
      ask("One pixel is 0.5 mm wide, and the mask has 400 pixels. What is the area?", ["100 mm²", "One pixel covers 0.5 × 0.5 = 0.25 mm², and 400 × 0.25 = 100."], ["200 mm²", "You used the width once. An area needs width × width: 0.25 mm²."], ["400 mm²", "That would be right if one pixel were 1 mm wide."]),
      ask("Two rust spots touch, and you must count them. Which kind do you need?", ["Instance segmentation", "It gives each spot its own mask."], ["Semantic segmentation", "It would join the two into one area."], ["Classification", "It only says that the plate is rusty."]),
      ask("Why isn't segmentation always the best choice?", ["The labels take much more work", "Every edge must be traced. That's only worth it if you need the shape."], ["It can't find small things", "It can. The cost of labelling is the main reason."], ["It gives no position", "It gives the most exact position of all."]),
    ],
    related: ["model-types", "object-detection", "iou"],
  },
  {
    id: "anomaly-detection",
    definition: "An anomaly model learns only what normal parts look like. Anything that differs too much from normal is marked as unusual, so it can catch faults nobody has ever seen.",
    goals: ["Explain how a model can learn without defect photos", "Work out a simple limit for “too different”", "Know what this type can't tell you"],
    sections: [
      {
        title: "Knowing normal very well",
        blocks: [
          t("You know your own room so well that you notice at once when something has been moved. Nobody gave you a list of everything that could change. You only know how it normally looks."),
          visual("answer-anomaly"),
          t("This fits factories well. Good parts are made by the thousand every day, and defects are rare. And you can't collect photos of a fault that hasn't happened yet."),
        ],
      },
      {
        title: "How it works",
        blocks: [
          { kind: "flow", steps: [["Learn", "Cut good photos into small patches and describe each with numbers"], ["Remember", "Keep a memory of these normal patches"], ["Compare", "For each new patch, find the most similar normal one"], ["Score", "The bigger the difference, the more unusual it is"]] },
          t("This is how **PatchCore** works. **PaDiM** is similar, but instead of keeping the patches it stores the average and the spread for each place in the photo. In both, the describing is done by a pre-trained model. Because each patch gets its own score, the result can be shown as a **heat map**: red where the part looks most unusual."),
        ],
      },
      {
        title: "How different is too different?",
        blocks: [
          t("No two good parts are exactly alike, so good ones also get small scores. We need a limit above them. A simple start uses the average and the spread (the **standard deviation**) of the good parts' scores."),
          { kind: "formula", name: "Limit", plain: "average + 3 × standard deviation" },
          { kind: "example", title: "Setting the limit", steps: ["Scores of good parts: average 2.0, standard deviation 0.4.", "2.0 + 3 × 0.4 = 3.2", "A new part scores 4.1, which is above 3.2."], answer: "It's marked as unusual." },
          t("Why three? If the scores spread evenly around their average, like the heights of people, only about 1 good part in 700 lies above this limit. Real scores aren't always so tidy, so this is only a starting point. Check it with real good and bad parts, and move the limit until the mistakes are acceptable."),
        ],
      },
      {
        title: "What it can't do",
        blocks: [
          list("It can't **name** the defect. It says “unusual here”, not “scratch”.", "It can **miss** a fault that looks almost normal, such as a hair-thin crack.", "It also marks **harmless** things: dust, a drop of water, a new lamp.", "It needs a **steady** setup. Same camera, same light, same position, or everything looks unusual."),
          t("Often the two are combined. Detection finds the known defects by name, and anomaly detection watches for anything new."),
          vision("Anomaly detection isn't part of the Playground yet. The Introduction shows what it looks like."),
        ],
      },
    ],
    mistakes: [
      ["Letting a few bad parts slip into the photos of good ones.", "The model then learns that this fault is normal. Check the good photos carefully."],
      ["Showing only perfect parts.", "Include the normal variety, such as small colour changes, or harmless differences will raise alarms."],
    ],
    summary: ["It learns from good parts only, so it needs no defect photos.", "It can notice faults nobody has seen before.", "It can't name them, and it needs a steady camera and light."],
    questions: [
      ask("Good parts score 1.0 on average, with a standard deviation of 0.2. Where is the simple limit?", ["1.6", "1.0 + 3 × 0.2 = 1.6."], ["1.2", "That's only one standard deviation. Use three."], ["3.2", "Multiply only the 0.2 by three: 1.0 + 0.6."]),
      ask("What can an anomaly model not tell you?", ["What the defect is called", "It only knows that something isn't normal."], ["Where the part looks unusual", "It can: the heat map shows it."], ["That a new kind of fault has appeared", "That's exactly its strength."]),
      ask("The factory installs brighter lamps, and suddenly every part is unusual. Why?", ["The new photos no longer match what it learned as normal", "It compares with the old normal. It needs good photos in the new light."], ["All parts have become bad", "Unlikely. What changed is the light."], ["The model has too few classes", "It has no defect classes at all."]),
    ],
    related: ["model-types", "good-photos", "model-drift"],
  },
];
