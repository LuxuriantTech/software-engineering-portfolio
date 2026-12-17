// EvidenceDesk E4. See tests/research.test.mjs for the link to the recorded evaluation.
export const comparisons = [
  {
    label: "Citation precision", unit: "citations correct", counts: [[2, 10], [2, 5]],
    explanation: "Across the 18 answerable questions, the second version returned half as many citations. The same two were correct, so precision doubled.",
  },
  {
    label: "Answer accuracy", unit: "answers correct", counts: [[2, 18], [2, 18]],
    explanation: "The same two answers were correct. On five answerable questions, the system went from attempting an answer to declining to answer.",
  },
  {
    label: "Correct abstention", unit: "cases handled correctly", counts: [[3, 10], [5, 10]],
    explanation: "On the ten ambiguous or unanswerable questions, the second version handled two more cases correctly under the original scoring rules.",
  },
];
