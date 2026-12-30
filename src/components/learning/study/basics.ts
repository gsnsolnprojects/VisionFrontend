import { ask, list, steps, t, terms, vision, visual, type Study } from "./types";

export const BASICS: Study[] = [
  {
    id: "machine-vision",
    definition: "Machine vision is a camera and a computer doing a job that needs eyes. In a factory, that job is usually inspection: looking at every part and deciding whether it's good.",
    goals: ["Name the three parts of an automated inspection system", "Explain why a sample misses rare defects", "Work out what a small defect rate means over a day"],
    sections: [
      {
        title: "What inspection means",
        blocks: [
          t("Every machine makes a bad part now and then. **Inspection** is checking parts before they go on to the next step or to the customer. A part that doesn't meet its requirements has a **defect**: a missing cap, a bent nail head, an empty tablet pocket."),
          t("There are two ways to do it. In **sampling**, someone checks a few parts from every box and assumes the rest are similar. In **100% inspection**, every single part is checked. Sampling is cheap and catches problems that affect many parts, but it misses the rare single bad one."),
          { kind: "table", head: ["", "Sampling", "Checking every part"], rows: [["Parts looked at", "A few from each batch", "All of them"], ["Finds a machine that has gone wrong", "Yes, after a while", "Yes, quickly"], ["Finds one rare bad part", "Only by luck", "Very likely"], ["Can be done by hand", "Yes", "Hardly, on a fast line"]] },
          visual("sampling"),
        ],
      },
      {
        title: "Why small numbers matter",
        blocks: [
          t("A defect rate looks harmless until you multiply it by the number of parts made."),
          { kind: "formula", name: "Bad parts a day", plain: "parts a day × defect rate" },
          { kind: "example", title: "A bottling line", steps: ["The line fills 120 bottles a minute and runs 16 hours a day: 120 × 60 × 16 = 115,200 bottles.", "One bottle in 1,000 has no cap, a defect rate of 0.1%.", "115,200 × 0.001 = 115.2"], answer: "About 115 bottles without a cap, every day." },
        ],
      },
      {
        title: "Eye, brain and hand",
        blocks: [
          t("An automated inspection system copies what a person at the line would do. It has three parts."),
          { kind: "flow", steps: [["Eye", "The camera and its light take a clear photo of each part."], ["Brain", "The computer runs the model on the photo and decides: good or bad."], ["Hand", "An arm, a flap or a puff of air takes the bad part off the line."]] },
          terms(
            ["Inspecting", "Is anything wrong with this part? This is what the course is about."],
            ["Measuring", "How long, wide or round is it?"],
            ["Reading", "What does the barcode, the date or the serial number say?"],
            ["Guiding", "Where exactly does the part lie, so that a robot can pick it up?"]
          ),
          t("These are the four big jobs of machine vision, and all of them use the same eye and brain. The light is as important as the camera. A scratch that can't be seen in the photo can't be found by any computer, however clever it is."),
        ],
      },
      {
        title: "People and machines",
        blocks: [
          t("People are excellent inspectors for a short time. They understand things they have never seen before and can explain what went wrong. But looking for rare faults is tiring, and attention drops during a long shift."),
          t("A machine doesn't get tired: it checks the last part of the day exactly like the first. It is only as good as what it was taught, though, and it can't use common sense. So most factories use both: the machine checks everything, and people teach it, look at the doubtful cases and fix the cause."),
        ],
      },
    ],
    mistakes: [
      ["Buying a camera first and thinking about the defect later.", "Start with the defect: how big it is, how it looks and how fast the parts move. That decides the camera and the light."],
      ["Expecting the system to be right every single time.", "Decide beforehand which mistakes you can live with, and measure how often they happen."],
    ],
    summary: ["Inspection finds bad parts before the customer does.", "A tiny defect rate still means many bad parts when production is large.", "An inspection system has an eye (camera), a brain (computer with a model) and a hand (arm or flap)."],
    questions: [
      ask("A line makes 50,000 parts a day, and 0.2% are bad. How many bad parts is that?", ["100", "50,000 × 0.002 = 100."], ["10", "That would be 0.02%. Multiply 50,000 by 0.002."], ["1,000", "That would be 2%. Multiply 50,000 by 0.002."]),
      ask("Which part of the system decides whether a part is good?", ["The computer with the model", "It's the brain: it gets the photo and gives the answer."], ["The camera", "The camera only takes the photo. It's the eye."], ["The arm", "The arm is the hand: it does what the computer decided."]),
      ask("Why does sampling miss rare defects?", ["Most parts are never looked at", "If one part in a thousand is bad and you check ten, you'll almost certainly miss it."], ["Inspectors are careless", "Even a perfect inspector can't find a fault in a part nobody checked."], ["Rare defects are always small", "Rare says how often it happens, not how big it is."]),
    ],
    related: ["digital-images", "inspection-line", "errors"],
  },
  {
    id: "digital-images",
    definition: "To a computer, a photo is a grid of small dots called pixels, and each pixel is stored as numbers. Everything a model finds, it finds in those numbers.",
    goals: ["Explain what a pixel and a colour channel are", "Work out how many numbers one photo holds", "See why a defect needs enough pixels to be found"],
    sections: [
      {
        title: "A photo is a table of numbers",
        blocks: [
          t("Zoom far into any photo and you'll see small squares, each with one colour. These are **pixels**. In a black-and-white photo, each pixel is one number that says how bright it is. Usually 0 means black, 255 means white, and everything between is a shade of grey."),
          visual("pixels"),
        ],
      },
      {
        title: "Colour needs three numbers",
        blocks: [
          t("A colour photo stores three numbers for each pixel: how much **red**, **green** and **blue** it has. Together they are called RGB, and each of the three is a **channel**. Pure red is (255, 0, 0), white is (255, 255, 255) and a yellow is close to (255, 220, 0)."),
          { kind: "formula", name: "Numbers in one photo", plain: "width × height × channels" },
          { kind: "example", title: "A photo as the model gets it", steps: ["The photo is 640 pixels wide and 640 pixels high.", "It's in colour, so it has 3 channels.", "640 × 640 × 3 = 1,228,800"], answer: "More than 1.2 million numbers, for one photo." },
        ],
      },
      {
        title: "Why this is hard for a computer",
        blocks: [
          t("You see “a nail with a bent head”. The computer sees a million numbers, none of which says “nail”. Worse, the numbers change all the time while the nail stays the same:"),
          list("Move the nail a little, and almost every number moves to another place.", "Make the light brighter, and nearly all the numbers go up.", "Turn the nail, and the whole table looks different."),
          t("A model has to find the **pattern** that stays the same behind these changes. That's why we need to teach it with many examples."),
        ],
      },
      {
        title: "Resolution: enough dots to see the defect",
        blocks: [
          t("**Resolution** is how many pixels a photo has. What matters for inspection is how many of them fall on the defect. If a scratch covers only two or three pixels, there's no shape left to recognise."),
          t("More resolution isn't free: twice the width and twice the height means four times as many numbers to work through. You can work out what you need on the page about image size."),
        ],
      },
    ],
    mistakes: [
      ["Enlarging a small photo to get more detail.", "Enlarging only spreads the same information over more pixels. Take the photo again from closer, or with a better camera."],
      ["Assuming the computer sees what you see.", "Zoom in on the defect. If you can't recognise it from its few pixels, the model will struggle too."],
    ],
    summary: ["A photo is a grid of pixels, and each pixel is stored as numbers.", "Grey needs one number per pixel, colour needs three: red, green and blue.", "The same part gives different numbers in every photo, so a model must learn the pattern behind them."],
    questions: [
      ask("How many numbers does a 100 × 100 colour photo hold?", ["30,000", "100 × 100 pixels × 3 channels = 30,000."], ["10,000", "That's the number of pixels. Each one has three numbers in colour."], ["300", "Multiply width × height × 3."]),
      ask("In a grey photo, what does the number 250 mean?", ["Almost white", "255 is white, so 250 is very bright."], ["Almost black", "0 is black. 250 is at the other end."], ["The pixel's position", "The number is the brightness. The position is where it stands in the grid."]),
      ask("You make the light in the hall brighter. What happens to the photo's numbers?", ["Nearly all of them change", "The part is the same, but almost every pixel gets a higher number. The model has to cope with that."], ["Only the defect's numbers change", "The light falls on the whole part, so nearly every pixel changes."], ["Nothing changes", "The numbers are brightness, so they follow the light."]),
    ],
    related: ["image-size", "good-photos", "neural-networks"],
  },
  {
    id: "supervised-learning",
    definition: "In supervised learning, a machine is shown many examples together with the right answers. It works out by itself what connects the two, and can then answer for examples it has never seen.",
    goals: ["Explain why fixed rules fail on real photos", "Say what makes learning “supervised”", "Explain what it means when a model generalises"],
    sections: [
      {
        title: "Two ways to tell a computer what to do",
        blocks: [
          t("Normally, a programmer writes rules: “if the amount is above the balance, refuse the payment”. That works when the rule is clear. Now try it for a missing bottle cap: “if there's blue at the top, the bottle is good”. Try that rule on four bottles:"),
          visual("rule"),
          t("You could add more rules for the ring, the other colours and the lamp, but there's always another case nobody thought of."),
          t("**Machine learning** turns the work around. You don't write the rule. You give examples and answers, and the computer finds a rule that fits them."),
          { kind: "table", head: ["", "You give", "The computer gives"], rows: [["Writing rules", "Photos and rules", "Answers"], ["Learning from examples", "Photos and answers", "A model, which holds the rules it found"]] },
        ],
      },
      {
        title: "Why it's called supervised",
        blocks: [
          t("There's a teacher who gives the right answers. In our case the teacher is the person who labels the photos. For each one, the model makes a guess, compares it with the label and corrects itself."),
          { kind: "flow", steps: [["Example", "A photo of a nail"], ["Guess", "The model says “good”"], ["Label", "The person said “bad head”"], ["Correction", "The model changes itself a little"]], loop: "Repeated many thousands of times" },
          terms(
            ["Unsupervised learning", "There are no answers, only examples. The computer looks for groups or for things that stand out. Anomaly detection is close to this."],
            ["Reinforcement learning", "The computer tries actions and gets a reward, like a robot learning to walk. It's rarely used for inspection."]
          ),
        ],
      },
      {
        title: "The goal is new photos",
        blocks: [
          t("Getting the study photos right proves little: a student can learn the answers by heart. What counts is **generalisation**, doing well on photos the model has never seen. That's why some photos are always kept back for a test."),
          t("A model generalises to what is **similar** to its examples. If it only ever saw nails on a blue belt, a grey belt may confuse it. It learned from your examples, and nothing in them said that belts can be grey."),
        ],
      },
      {
        title: "When rules are still better",
        blocks: [
          t("Learning isn't always the answer. If the question is simple and nothing around it changes, a rule is cheaper and easier to explain."),
          list("Measuring a length against a limit: use a rule.", "Reading a barcode: use a ready-made reader.", "Finding scratches, dents or missing pieces that look different each time: learn from examples."),
        ],
      },
    ],
    mistakes: [
      ["Showing only the clear, easy cases.", "Include the difficult ones too: weak light, small defects, parts lying at an angle. The model learns only what it's shown."],
      ["Believing the machine “understands” what a defect is.", "It has found patterns that fit your examples. If the examples are wrong or one-sided, so are the patterns."],
    ],
    summary: ["Instead of writing rules, we show examples with the right answers.", "The people who label the photos are the teachers.", "A model is good when it does well on new photos, not on the ones it studied."],
    questions: [
      ask("What do you give the computer in supervised learning?", ["Examples together with the right answers", "The labels are the answers it learns from."], ["Only the photos", "Without answers it couldn't tell whether its guess was right."], ["A list of rules", "That's normal programming. Here the computer finds the rules."]),
      ask("A model gets every study photo right, but fails on new ones. What went wrong?", ["It didn't generalise", "It fits its own examples but not the world outside them."], ["It needs more rules", "Nobody writes rules here. It needs more varied examples."], ["Nothing, the score is perfect", "Only new photos show whether it has learned something useful."]),
      ask("Which task is better solved with a simple rule?", ["Checking that a rod is between 99 and 101 mm long", "One clear number and a fixed limit: a rule is enough."], ["Finding scratches on metal", "Every scratch looks different, so a rule can't describe them all."], ["Spotting damaged tablets", "Damage comes in many shapes. Examples work better."]),
    ],
    related: ["neural-networks", "dataset", "overfitting"],
  },
  {
    id: "neural-networks",
    definition: "The model is the part that learns. Ours is a neural network: millions of small calculations in layers, each with numbers called weights. Training means finding good values for those weights.",
    goals: ["Work out by hand what one neuron does", "Explain what layers do, from edges to whole parts", "Say what is actually stored in a trained model"],
    sections: [
      {
        title: "One neuron",
        blocks: [
          t("A **neuron** takes a few numbers, multiplies each by a **weight**, adds them up and adds one more number, the **bias**. A large weight means “this matters a lot”. A negative one means “this speaks against it”. The result is then passed through an **activation function**, which decides how strongly the neuron reacts."),
          { kind: "formula", name: "Output", plain: "activation(input₁ × weight₁ + input₂ × weight₂ + … + bias)", where: [["activation", "here the sigmoid, which turns any number into one between 0 and 1. Inside modern models it's often a simpler function, such as ReLU"], ["bias", "how easily the neuron reacts"]] },
          { kind: "example", title: "Does this look like the edge of a defect?", steps: ["The inputs are 0.9 (it's dark here) and 0.7 (there's a sharp edge).", "The weights are 2 and 1, and the bias is −1.", "0.9 × 2 + 0.7 × 1 − 1 = 1.5", "The sigmoid of 1.5 is 0.82."], answer: "The neuron is 82% active: probably yes." },
          visual("neuron"),
        ],
      },
      {
        title: "Many neurons in layers",
        blocks: [
          t("One neuron can only answer a very simple question. The power comes from putting them in **layers**, where each layer works with the answers of the one before. Many layers make a network “deep”, which is where the name **deep learning** comes from."),
          { kind: "flow", steps: [["First layers", "Edges, corners and colours"], ["Middle layers", "Curves, textures and simple shapes"], ["Last layers", "Whole things: a nail head, a missing cap"]] },
          t("Nobody tells a layer what to look for. It works this out during training, because it helps to get the answers right."),
        ],
      },
      {
        title: "Looking with a small window",
        blocks: [
          t("For photos we use **convolution**. A small window of weights, often 3 × 3, slides over the photo and asks the same question at every place: “is there an edge here?”. This has two advantages. The window has only a few weights, and it finds the same pattern wherever it is in the photo."),
          visual("window"),
          { kind: "example", title: "Weights in one small layer", steps: ["A 3 × 3 window looks at 3 colour channels: 3 × 3 × 3 = 27 weights.", "One bias is added: 28.", "The layer has 16 different windows: 16 × 28 = 448"], answer: "Only 448 numbers to learn, however large the photo is." },
        ],
      },
      {
        title: "What is in the finished model",
        blocks: [
          t("A trained model is a file with its weights and the plan of its layers. The photos aren't in it. The small models used for inspection have a few million weights, and they are also called the model's **parameters**."),
          t("That is also why it can't easily explain itself. There's no sentence inside that says “a nail is bad if…”, only millions of numbers that work well together."),
          vision("When you download a model, you get this file. Using it on a new photo is called **inference**: the photo goes in, passes through the layers once, and the answer comes out."),
        ],
      },
    ],
    mistakes: [
      ["Thinking the model works like a human brain.", "The name comes from nerve cells, but a neuron here is only a few multiplications, a sum and an activation function."],
      ["Confusing the weights with the settings you choose.", "The model finds its weights during training. You choose settings such as epochs and batch size before it starts."],
    ],
    summary: ["A neuron multiplies its inputs by weights, adds a bias and reacts more or less strongly.", "Early layers see edges, later layers see whole parts.", "Training changes the weights, and the finished model is mostly those weights."],
    questions: [
      ask("Inputs are 1 and 0.5, weights are 2 and −2, the bias is 0. What is the sum?", ["1", "1 × 2 + 0.5 × (−2) + 0 = 2 − 1 = 1."], ["3", "The second weight is negative, so it takes away: 2 − 1."], ["0", "1 × 2 is 2 and 0.5 × (−2) is −1. Add them."]),
      ask("What changes inside the model while it trains?", ["Its weights", "Learning means finding better values for the weights."], ["The number of photos", "The photos stay the same. The model changes."], ["Its layers", "The plan of the layers stays the same. Only the numbers in it change."]),
      ask("What do the first layers of a vision model usually react to?", ["Edges and colours", "Simple things first. Later layers combine them into shapes and parts."], ["Whole defects", "That needs many layers that build on each other."], ["The file name", "The model only gets the pixels."]),
    ],
    related: ["training", "pre-trained-models", "model-size"],
  },
  {
    id: "pre-trained-models",
    definition: "A pre-trained model has already learned to see from a very large collection of everyday photos. Using that knowledge for a new job is called transfer learning. Training the model further on your own photos is called fine-tuning.",
    goals: ["Explain which knowledge can be carried over and which can't", "Say why this needs far fewer photos", "Know when a pre-trained start helps less"],
    sections: [
      {
        title: "The idea",
        blocks: [
          t("Someone who plays the piano learns the organ faster than a person who has never touched a keyboard. Reading notes and moving the fingers carries over. Only the new part has to be learned."),
          t("The early layers of a vision model find edges, corners, colours and textures. Those are the same on a dog, a car and a nail. So we take a model that already has them and teach it only what is new."),
          { kind: "table", head: ["Layers", "What they know", "For your defects"], rows: [["Early", "Edges, colours, light", "Can be used as they are"], ["Middle", "Shapes, textures", "Need a small change"], ["Last", "“Dog”, “car”, “cup”", "Replaced by your classes and learned again"]] },
        ],
      },
      {
        title: "Where the first knowledge comes from",
        blocks: [
          t("Many detection models start from **COCO**, a public collection with more than 100,000 labelled photos of 80 everyday things, from people to teddy bears. Training on it takes strong computers a long time. It's done once, and everyone can build on the result."),
        ],
      },
      {
        title: "What happens in fine-tuning",
        blocks: [
          steps("The weights of the pre-trained model are loaded instead of random numbers.", "The last part, which gives the answers, is made new for your classes, for example “bad head” and “no head”.", "The model trains on your photos. The new part changes a lot, the rest only a little."),
          t("Because the model starts close to a good answer, the loss drops quickly in the first epochs, and a small learning rate is enough. Large steps would wipe out what it already knows."),
        ],
      },
      {
        title: "How much it helps",
        blocks: [
          t("Starting with random weights, a model usually needs a very large number of photos before it finds anything. With a pre-trained start, a few hundred good photos can already give a useful model for a clear defect."),
          visual("head-start"),
          t("The help is smaller when your photos look nothing like everyday photos, for example X-ray or heat images. It still tends to help, but you should plan for more examples."),
          vision("Every training in Vision-M starts from a pre-trained model. You choose its size, Nano or Small, and your photos do the rest."),
        ],
      },
    ],
    mistakes: [
      ["Expecting a pre-trained model to know your defects already.", "It knows how to see, but it has never heard of your part. It still needs your labelled photos."],
      ["Using a high learning rate to speed things up.", "Large steps destroy the knowledge you started with. Keep to the usual range."],
    ],
    summary: ["A pre-trained model already knows edges, colours and shapes.", "Fine-tuning teaches it your classes on top.", "This is why a few hundred good photos can be enough to start."],
    questions: [
      ask("Which knowledge carries over best to a new job?", ["Finding edges and textures", "They are the same in all photos, so the early layers can be reused."], ["The names of everyday things", "“Dog” and “car” are no use on your line. That part is learned again."], ["Your defect classes", "The pre-trained model has never seen them."]),
      ask("Why does fine-tuning need fewer photos?", ["The model already knows how to see", "Only the new part, your defects, must be learned."], ["It copies the answers from COCO", "COCO has no nails or blister packs. It gives general sight, not your answers."], ["Your photos are larger", "The size of the photos has nothing to do with it."]),
      ask("When does a pre-trained start help less?", ["When the photos look very different, such as X-rays", "What it learned from everyday photos fits them less well."], ["When the parts are small", "Small parts are still ordinary photos. Image size matters more there."], ["When there are two classes", "The number of classes doesn't decide this."]),
    ],
    related: ["neural-networks", "learning-rate", "dataset"],
  },
];
