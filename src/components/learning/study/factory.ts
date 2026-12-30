import { ask, list, steps, t, terms, vision, visual, type Study } from "./types";

export const FACTORY: Study[] = [
  {
    id: "inspection-line",
    definition: "On an inspection line, a photo, a decision and an action must follow each other for every part, before the next one arrives. The model is only one link in this chain.",
    goals: ["Follow a part through the whole system", "Work out how much time there is for each part", "Place the arm so that it hits the right part"],
    sections: [
      {
        title: "The journey of one part",
        blocks: [
          { kind: "flow", steps: [["Trigger", "A sensor notices the part"], ["Photo", "The lamp flashes and the camera takes the picture"], ["Decision", "The model looks for defects, the limit is applied"], ["Signal", "“Reject” goes to the line's control"], ["Action", "The arm or a puff of air removes the part"]] },
          t("The line's control is usually a **PLC**, a small, very reliable computer that runs the machines. The vision computer tells it the result, and the PLC moves the arm at the right moment."),
          t("Using a trained model on new photos is called **inference**. The model doesn't learn anything any more. It only answers."),
        ],
      },
      {
        title: "How much time is there?",
        blocks: [
          { kind: "formula", name: "Time for one part", top: "60 seconds", bottom: "parts per minute" },
          { kind: "example", title: "A bottling line", steps: ["120 bottles a minute: 60 ÷ 120 = 0.5 seconds for each.", "Photo 15 ms, transfer 20 ms, model 25 ms, signal and arm 60 ms.", "Together: 15 + 20 + 25 + 60 = 120 ms"], answer: "120 of 500 milliseconds are used. There's plenty of room." },
          visual("line-time"),
          t("On very fast lines, the steps overlap: while the arm removes one part, the camera already photographs the next. Then only the **slowest single step** has to fit into the time."),
        ],
      },
      {
        title: "Hitting the right part",
        blocks: [
          t("While the computer thinks, the belt moves on. The arm stands further down the line, and must strike exactly when the bad part passes it."),
          { kind: "formula", name: "The part arrives after", top: "distance from the camera to the arm", bottom: "speed of the belt" },
          { kind: "example", title: "When must the arm move?", steps: ["The arm is 0.4 m further along the belt than the camera, and the belt runs at 0.5 m a second.", "0.4 ÷ 0.5 = 0.8 seconds until the part arrives.", "The arm itself needs 0.05 seconds to move: 0.8 − 0.05 = 0.75", "The decision is ready after 0.06 seconds, so there's plenty of time."], answer: "The arm gets its signal 0.75 seconds after the photo." },
          visual("delay"),
          t("If the belt sometimes slows down, a fixed time isn't good enough. Then an **encoder** on the belt measures how far it has really moved."),
        ],
      },
      {
        title: "Planning for trouble",
        blocks: [
          list("What happens when the camera fails? Stopping the line is often safer than letting parts pass unchecked.", "Keep the photos of rejected parts. They show whether the model was right, and are the best material for the next training.", "Try the system beside the old check for a while, and compare the two before you rely on it."),
          vision("GSN's Vision-M Station is made for this step: a camera and a computer at the line that check parts with a trained model."),
        ],
      },
    ],
    mistakes: [
      ["Measuring only how long the model takes.", "Taking the photo, sending it and moving the arm often take longer. Measure the whole chain."],
      ["Changing the light or the camera after training.", "The model learned from the old photos. If you must change something, take new photos and train again."],
    ],
    summary: ["Trigger, photo, decision, signal, action: the whole chain must fit into the time for one part.", "Time for one part = 60 ÷ parts per minute.", "The part reaches the arm after distance ÷ speed, and the arm needs its signal a little earlier."],
    questions: [
      ask("A line makes 240 parts a minute. How much time is there for each?", ["0.25 seconds", "60 ÷ 240 = 0.25."], ["4 seconds", "That's 240 ÷ 60, the parts in one second."], ["2.4 seconds", "Divide the 60 seconds by the number of parts."]),
      ask("The arm is 1 m further along than the camera, the belt runs at 2 m a second. When must it strike?", ["0.5 seconds after the photo", "1 ÷ 2 = 0.5."], ["2 seconds after the photo", "Divide the distance by the speed, not the other way round."], ["At once", "The part is still on its way to the arm."]),
      ask("What does the model do on the line?", ["It answers, but no longer learns", "This is inference. Learning happens in a new training."], ["It learns from every part", "Nobody gives it the right answers there, so it can't learn."], ["It moves the arm itself", "It only gives the result. The PLC moves the arm."]),
    ],
    related: ["machine-vision", "model-drift", "model-size"],
  },
  {
    id: "model-drift",
    definition: "A trained model stays as it is, but the factory doesn't. When the photos slowly become different from the ones it learned from, its answers get worse. This is called drift.",
    goals: ["Name typical reasons for drift", "Notice it before customers do", "Plan a retraining that really makes things better"],
    sections: [
      {
        title: "The world moves on",
        blocks: [
          t("A map of a city is right on the day it's printed. Then a road is closed and a bridge is built. The map hasn't changed, but it's wrong more and more often. A model is such a map of your production."),
          { kind: "table", head: ["What changes", "Example", "What you notice"], rows: [["The surroundings", "A lamp gets weaker, the lens is dusty", "The confidence drops slowly"], ["The part", "A new supplier, another colour", "Many false alarms at once"], ["The defects", "A new machine makes a new fault", "Misses, often unnoticed"], ["The rules", "The customer now accepts small scratches", "The model is right by the old rules"]] },
        ],
      },
      {
        title: "Noticing it early",
        blocks: [
          t("The model won't tell you that it's getting worse. You have to measure it. Take a few parts regularly, check them by hand and compare."),
          steps("Every week, take for example 200 parts at random and check them carefully by hand.", "Compare with the model: how many good parts did it reject?", "Send the same few **known bad parts** through the line, for example every morning. Does it catch them all?", "Write the numbers down, so you see a trend.", "Decide beforehand from which value you'll act."),
          t("The known bad parts are important. If one part in a thousand is bad, 200 random parts will usually hold none, so they can't tell you anything about misses."),
          { kind: "formula", name: "Rate of false alarms", top: "good parts that were rejected", bottom: "all good parts checked" },
          { kind: "example", title: "Watching for four weeks", steps: ["Of 200 good parts each week, 2, 3, 6 and 11 were rejected.", "2 ÷ 200 = 1%, then 1.5%, 3% and 5.5%."], answer: "A clear trend. Look at the camera, the light and the parts now, not in another month." },
          visual("drift"),
        ],
      },
      {
        title: "Clean first, then train",
        blocks: [
          t("Not every problem needs a new training. A dusty lens needs a cloth. A tired lamp needs replacing. If you train on dusty photos, the model gets used to the dust, and you have to train again after cleaning."),
        ],
      },
      {
        title: "Training again, the right way",
        blocks: [
          { kind: "flow", steps: [["Collect", "Keep photos of mistakes and doubtful cases"], ["Label", "With the same rules as before"], ["Train", "Old and new photos together"], ["Compare", "Old and new model on the same test photos"], ["Replace", "Only if the new one is better"]], loop: "And watch again" },
          list("**Keep the old photos.** A model trained only on the new ones can forget what it knew before.", "**Renew the test photos too.** They must show today's production, or the score answers yesterday's question.", "**Keep the old version.** If the new model disappoints, you can go back at once."),
          t("Give each model a version number, and note which photos and settings it was trained with. A year later, nobody will remember."),
          vision("In Vision-M, each training creates its own model, so older ones stay available for comparison."),
        ],
      },
    ],
    mistakes: [
      ["Training once and forgetting about it.", "Plan the checks from the first day, just like the maintenance of a machine."],
      ["Training only with the new photos.", "The model can lose its old knowledge. Mix old and new."],
    ],
    summary: ["The model doesn't change, but the world around it does.", "Check a few parts by hand and send known bad ones through, regularly, and watch the trend.", "Clean first, then retrain with old and new photos, and compare before you switch."],
    questions: [
      ask("The false alarms rise slowly over weeks. What do you check first?", ["The lens and the light", "Dust and tired lamps are common, and quick to put right."], ["The number of epochs", "The model hasn't changed since its training."], ["Nothing, it will settle", "A trend like this rarely turns around by itself."]),
      ask("Why do you train with old and new photos together?", ["So the model doesn't forget what it knew", "With new photos only, older defects may be lost."], ["Because the new ones are worse", "They're often the most valuable ones."], ["To make the training shorter", "More photos make it longer, but better."]),
      ask("When do you replace the old model with the new one?", ["When it's better on the same, up-to-date test photos", "Only a fair comparison tells you."], ["As soon as its training is done", "New isn't always better. Compare first."], ["Never", "Then drift would make the results worse and worse."]),
    ],
    related: ["inspection-line", "dataset", "errors"],
  },
];
