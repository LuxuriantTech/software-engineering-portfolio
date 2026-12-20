// E4 is a recorded development comparison. research.test.mjs checks the raw denominators.
export const comparisons = [
  {
    label: "Correct citations", counts: [[2, 10], [2, 5]],
    explanation: "On the 18 answerable questions, the second version cited five passages instead of ten. The same two citations were correct.",
    link: "?group=answerable", action: "Compare the original citations",
  },
  {
    label: "Correct answers", counts: [[2, 18], [2, 18]],
    explanation: "Both versions answered the same two questions correctly. In one failure, the assistant cited a reading from 10:40 for a question about 10:15.",
    link: "?case=e4-a10", action: "Inspect the wrong reading",
  },
  {
    label: "Correct abstentions", counts: [[3, 10], [5, 10]],
    explanation: "Ten questions were ambiguous or lacked evidence. The second version correctly withheld a definite answer in two more cases.",
    link: "?group=uncertain", action: "Inspect the ten uncertain cases",
  },
];
