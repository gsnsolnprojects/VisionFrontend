import type { Question } from "./lessonKit";
import type { LessonId } from "./steps";

/** Lesson 1's question where it is told as the story of a factory */
export const factoryQuestion = (one: string, many: string): Question => ({
  ask: `Why do factories use an automated vision system to check their ${many}?`,
  options: [
    { text: `Because the machines make bad ${many} all the time`, why: `Most ${many} are fine. The few bad ones are hard to catch because there are so many ${many}.` },
    { text: `Because too many ${many} pass, too fast, for a person to check every one all day`, right: true, why: `A camera and a computer look at every single ${one}, and never get tired.` },
    { text: `Because a camera can repair a bad ${one}`, why: `It can't repair anything. It finds the bad ${one}, so it can be taken off the line.` },
  ],
});

/** What is asked at the end of each lesson: one question, or several where there's more to check */
export const QUICK_QUESTIONS: Record<LessonId, Question | Question[]> = {
  problem: {
    ask: "A factory wants to use AI inspection. What should it decide first?",
    options: [
      { text: "Which camera to buy", why: "The camera depends on what you need to see, so that comes later." },
      { text: "Which defects it must catch, and on which part", right: true, why: "Photos, labels, camera and model all follow from that one decision." },
      { text: "Which model is the biggest", why: "The best model can't help if nobody has said what it should look for." },
    ],
  },
  machine: {
    ask: "Why do we start with a pre-trained model?",
    options: [
      { text: "It already knows which products are bad", why: "Not yet. It has never seen your product, so that is what we have to teach it." },
      { text: "It can already see, so we only teach it our own product", right: true, why: "Like a student who can already read. That saves a lot of photos and time." },
      { text: "Then we don't need any photos", why: "We still do. Without photos of the product it can't learn what is good and what is bad." },
    ],
  },
  examples: {
    ask: "Why do we show the model photos, instead of writing a rule for what a defect looks like?",
    options: [
      { text: "Defects look different every time, so one rule can't describe them all", right: true, why: "From many different examples, the model works out what they have in common." },
      { text: "Photos are quicker to make than rules", why: "Collecting good photos takes work. We do it because rules don't fit." },
      { text: "A computer can't follow rules", why: "It follows rules very well. The problem is that nobody can write one that fits every defect." },
    ],
  },
  dataset: {
    ask: "Why do we keep some photos hidden from the model until the end?",
    options: [
      { text: "To make training faster", why: "It's a little faster, but that isn't the reason." },
      { text: "Because those photos are poor", why: "They are just as good. That's what makes the test fair." },
      { text: "To see how it does on photos it has never seen", right: true, why: "In a factory every photo is new, so that's what we have to test." },
    ],
  },
  labelling: {
    ask: "Which box is the best label?",
    options: [
      { text: "Box A", why: "It takes in too much background." },
      { text: "Box B", right: true, why: "It covers all of it, with only a little room around it." },
      { text: "Box C", why: "It has slipped to the side, so part of it is left out." },
    ],
  },
  variations: {
    ask: "You flip a labelled photo to make a copy. What happens to its label?",
    options: [
      { text: "It has to move to where the defect is now", right: true, why: "Vision-M does this for you, so every copy is labelled correctly." },
      { text: "It stays where it was", why: "Then the box would point at an empty spot, and teach the model something wrong." },
      { text: "It's deleted, so you label the copy again", why: "You don't have to. The label can be flipped together with the photo." },
    ],
  },
  training: {
    ask: "The mistakes have stopped falling and the score is flat. What does that tell you?",
    options: [
      { text: "The training is broken", why: "It's normal. Every training flattens out in the end." },
      { text: "The model has learned most of what it can from these photos", right: true, why: "To get further now, better or more varied photos help more than extra passes." },
      { text: "The model is now perfect", why: "Flat only means it isn't improving any more. It may still miss defects." },
    ],
  },
  settings: [
    {
      ask: "Every part on your line must be checked in a split second. Which model do you try first?",
      options: [
        { text: "The biggest one, because it learns the finest details", why: "It does, but it also needs more time for every photo. On a fast line that can be too slow." },
        { text: "A small one, because it decides faster", right: true, why: "If it turns out to miss fine details, you can still try a bigger one." },
        { text: "Any of them, because size only changes the training time", why: "Size also decides how long the model needs for each part on the line." },
      ],
    },
    {
      ask: "The model gets better and better on the photos it studied, but worse on new photos. What happened?",
      options: [
        { text: "Too many epochs: it is memorising its own photos", right: true, why: "That's overfitting. In a factory every photo is new, so the score on new photos is the one that counts." },
        { text: "Too few epochs: it needs more time", why: "With too few epochs it does badly on both. Here it does very well on the photos it studied." },
        { text: "Nothing is wrong, because one score is still rising", why: "The rising one is only for photos it already knows. New photos are what the factory will show it." },
      ],
    },
    {
      ask: "What does a batch size of 8 mean?",
      options: [
        { text: "The model studies every photo 8 times", why: "That would be 8 epochs." },
        { text: "Only 8 photos are used for the training", why: "All the training photos are used, in groups of 8." },
        { text: "The model looks at 8 photos, then corrects itself once", right: true, why: "Then it takes the next 8, until it has seen every photo. That is one epoch." },
      ],
    },
    {
      ask: "The training stops because the computer ran out of memory. What do you make smaller?",
      options: [
        { text: "The number of epochs", why: "That makes the training shorter. Each group of photos still needs just as much memory." },
        { text: "The batch size", right: true, why: "Fewer photos have to fit in the memory at the same time." },
        { text: "The learning rate", why: "That changes how big each correction is, not how much memory it needs." },
      ],
    },
    {
      ask: "Your model keeps missing very small defects. Which setting would you try first?",
      options: [
        { text: "A larger image size", right: true, why: "The defects take up more pixels, so the model has more to see." },
        { text: "Fewer epochs", why: "Then it learns less, not more." },
        { text: "A smaller batch", why: "That changes how often it corrects itself. The defect is still just as small." },
      ],
    },
    {
      ask: "The learning rate is far too small. What happens?",
      options: [
        { text: "The model jumps over the best answer again and again", why: "That's what happens when it's too big." },
        { text: "The photos become blurry", why: "That's the image size. The learning rate doesn't touch the photos." },
        { text: "The model learns so slowly that it may never get there", right: true, why: "Each correction is tiny, like walking down into the valley with baby steps." },
      ],
    },
    {
      ask: "You change three settings at once, and the model gets better. What is the problem?",
      options: [
        { text: "There is none, because it got better", why: "It did, but you've learned nothing for next time. One of the three may even have made it worse." },
        { text: "You can't tell which change helped", right: true, why: "Change one setting at a time, and you know exactly what each one does." },
        { text: "The model has to forget everything first", why: "Every training starts fresh anyway. The problem is what you can learn from the result." },
      ],
    },
  ],
  results: {
    ask: "A model raised 10 alarms. Eight were real defects and two were good parts. What is its precision?",
    options: [
      { text: "20%", why: "That's the share of false alarms. Precision counts the right ones." },
      { text: "80%", right: true, why: "8 of its 10 alarms were right." },
      { text: "You can't know without the missed defects", why: "You'd need those for recall. Precision looks only at the alarms." },
    ],
  },
  confidence: {
    ask: "You check tablets, and a missed defect could harm a patient. What do you do with the confidence limit?",
    options: [
      { text: "Set it very high, so there are no false alarms", why: "Then the harder defects stay silent, and those packs are sold." },
      { text: "Set it lower, and check a few extra alarms by hand", right: true, why: "A second look costs a minute. A missed defect could cost far more." },
      { text: "It makes no difference", why: "It decides which findings you ever get to see." },
    ],
  },
  factory: {
    ask: "The factory puts up new lights, and the model starts to miss defects. What should you do?",
    options: [
      { text: "Wait until it gets used to the light", why: "A trained model doesn't learn while it works." },
      { text: "Stop using AI", why: "There's no need. It can learn the new light the way it learned everything else." },
      { text: "Take photos in the new light, label them and train again", right: true, why: "Once it has learned from photos like these, it can handle them." },
    ],
  },
};

export interface TestQuestion extends Question {
  /** The lesson to go back to after a wrong answer */
  lesson: LessonId;
}

/** The final test. Each asks the student to use an idea, not to repeat a definition. */
export const TEST_QUESTIONS: TestQuestion[] = [
  {
    lesson: "problem",
    ask: "Why is a defect cheaper to catch inside the factory?",
    options: [
      { text: "Nobody outside has been affected by it yet", right: true, why: "Once it's sold, you also pay for returns, repairs and lost trust." },
      { text: "Defects grow bigger after the part is sold", why: "The defect may stay the same. It's the cost of dealing with it that grows." },
      { text: "Customers never notice defects", why: "They do, and that's what makes it expensive." },
    ],
  },
  {
    lesson: "examples",
    ask: "All your photos were taken in bright daylight, but the line also runs at night. What is the risk?",
    options: [
      { text: "None. A defect looks the same in any light", why: "To a model, the same defect in poor light can look like something new." },
      { text: "The model may miss defects in the light it never saw", right: true, why: "Photos should show every situation the model will meet." },
      { text: "Training will take twice as long", why: "The light in the photos doesn't change the training time." },
    ],
  },
  {
    lesson: "dataset",
    ask: "A model scores 99% on its training photos and 60% on the test photos. What happened?",
    options: [
      { text: "The test photos are wrong", why: "Possible, but this gap is the classic sign of something else." },
      { text: "The model is ready for the factory", why: "On new photos it gets far less right, and in a factory every photo is new." },
      { text: "It memorised its training photos", right: true, why: "That's overfitting. More varied photos usually help." },
    ],
  },
  {
    lesson: "labelling",
    ask: "You labelled two of the three defects in a photo and forgot one. What does the model learn from it?",
    options: [
      { text: "That the forgotten defect is fine", right: true, why: "Anything without a box counts as normal, so it learns to ignore defects like it." },
      { text: "Nothing. The photo is skipped", why: "The photo is still used, with the mistake in it." },
      { text: "It finds the third one by itself and adds a box", why: "It believes your labels. It never corrects them." },
    ],
  },
  {
    lesson: "variations",
    ask: "Which copy of a photo would not help the model?",
    options: [
      { text: "One turned by 90 degrees", why: "Useful, if parts can lie in any direction." },
      { text: "One so dark that nothing can be seen", right: true, why: "The label says there's a defect, but nothing is there to learn from." },
      { text: "One that is slightly brighter", why: "Useful. The light changes a little on every real line." },
    ],
  },
  {
    lesson: "training",
    ask: "What does a model do during one epoch?",
    options: [
      { text: "It looks once at every training photo and corrects itself along the way", right: true, why: "And then it starts again with the next epoch." },
      { text: "It looks at one single photo", why: "An epoch covers all the training photos." },
      { text: "It takes the final test", why: "The test photos stay hidden until training is over." },
    ],
  },
  {
    lesson: "settings",
    ask: "The learning rate is far too big. What happens?",
    options: [
      { text: "The model learns perfectly, only faster", why: "Big steps sound fast, but they don't land where you want." },
      { text: "It hardly moves", why: "That's what happens when it's too small." },
      { text: "It keeps jumping past the best answer", right: true, why: "Each correction is too large, so it never settles." },
    ],
  },
  {
    lesson: "results",
    ask: "There were 20 real defects. The model found 15 and raised no false alarms. Which is true?",
    options: [
      { text: "Precision is 75%, recall is 100%", why: "It's the other way round. Every alarm was right." },
      { text: "Precision is 100%, recall is 75%", right: true, why: "Every alarm was right, but 5 of the 20 defects were missed." },
      { text: "Both are 75%", why: "Precision looks only at the alarms, and all of those were right." },
    ],
  },
  {
    lesson: "confidence",
    ask: "You raise the confidence limit from 25% to 70%. What do you expect?",
    options: [
      { text: "Fewer false alarms, but more missed defects", right: true, why: "Only the surest findings are left." },
      { text: "More defects found", why: "A higher limit hides findings. It never adds any." },
      { text: "The model learns more", why: "The limit only decides what you see. The model stays the same." },
    ],
  },
  {
    lesson: "factory",
    ask: "The model is only 38% sure about a part. What is a good way to handle it?",
    options: [
      { text: "Always throw the part away", why: "Many of these parts are good, so that wastes money." },
      { text: "Let it pass without a word", why: "It could be a real defect." },
      { text: "Let a person decide, and keep the photo to train with", right: true, why: "The part is judged properly, and the next model learns from the hard case." },
    ],
  },
];
export const PASS_AT = 7;
