// Ready-made starting points for a lesson plan, plus Bloom's Taxonomy help.
export const BLOOM = {
  Remember: "define, list, name, recall, state",
  Understand: "explain, describe, summarise, compare",
  Apply: "solve, use, demonstrate, calculate",
  Analyze: "examine, classify, contrast, break down",
  Evaluate: "judge, justify, critique, defend",
  Create: "design, build, compose, invent",
};

export const METHODS = ["Lecture", "Discussion", "Demonstration", "Group work", "Q&A", "Project work"];
export const ASSESSMENT_TYPES = ["MCQs", "Short questions", "Oral questions", "Classroom activity"];

export const TEMPLATES = [
  {
    name: "Standard lesson",
    note: "Intro, explain, practise, wrap up",
    data: {
      objectives: [{ text: "Explain the main idea of the topic", bloom: "Understand" }, { text: "Solve simple practice questions", bloom: "Apply" }],
      methods: ["Lecture", "Q&A"],
      materials: "Textbook\nWhiteboard\nPractice worksheet",
      intro: "Ask two warm-up questions about the previous lesson.",
      steps: "Introduce the new topic\nWork through two examples on the board\nStudents try one example alone\nCheck answers together",
      studentActivities: "Solve the practice worksheet in pairs.",
      conclusion: "Summarise the key points and give a short homework task.",
      assessment: ["Short questions"],
      time: [["Introduction", 5], ["Teaching", 15], ["Practice", 15], ["Wrap up", 5]],
    },
  },
  {
    name: "Activity-based lesson",
    note: "Students learn by doing in groups",
    data: {
      objectives: [{ text: "Work in a group to complete a task", bloom: "Apply" }, { text: "Present findings to the class", bloom: "Create" }],
      methods: ["Group work", "Discussion", "Demonstration"],
      materials: "Activity cards\nChart paper and markers",
      intro: "Show a real-life problem related to the topic.",
      steps: "Divide the class into groups\nExplain the task and the time limit\nMove around and guide groups\nEach group presents in two minutes",
      studentActivities: "Complete the group task and present the result.",
      conclusion: "Discuss what each group learned.",
      assessment: ["Classroom activity", "Oral questions"],
      time: [["Introduction", 5], ["Group task", 20], ["Presentations", 10], ["Discussion", 5]],
    },
  },
  {
    name: "Revision lesson",
    note: "Recap and check understanding",
    data: {
      objectives: [{ text: "Recall the key facts from the unit", bloom: "Remember" }, { text: "Compare related ideas", bloom: "Analyze" }],
      methods: ["Q&A", "Discussion"],
      materials: "Summary notes\nQuiz questions",
      intro: "Play a quick recall game.",
      steps: "Recap each key idea in one minute\nAsk quick questions\nClear doubts",
      studentActivities: "Answer quiz questions and correct their own mistakes.",
      conclusion: "List topics that still need extra practice.",
      assessment: ["MCQs", "Oral questions"],
      time: [["Recap", 10], ["Quiz", 20], ["Doubts", 10]],
    },
  },
];
