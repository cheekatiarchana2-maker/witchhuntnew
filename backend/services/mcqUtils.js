const PLACEHOLDER_PATTERNS = [
  'option a',
  'option b',
  'option c',
  'option d',
  'correct definition',
  'placeholder',
  'generic',
  'unrelated exam',
  'different programming concept',
  'answer text',
  'topic',
  'correct answer',
  'incorrect answer',
];

const normalizeText = (text) =>
  String(text || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[“”]/g, '"')
    .toLowerCase();

const containsTopicKeyword = (text, topic) => {
  const normalized = normalizeText(text);
  const keywords = String(topic || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3);

  if (!keywords.length) return true;
  return keywords.some((keyword) => normalized.includes(keyword));
};

const isValidOption = (option, topic) => {
  if (typeof option !== 'string' || !option.trim()) return false;
  const normalized = normalizeText(option);
  if (PLACEHOLDER_PATTERNS.some((pattern) => normalized.includes(pattern))) return false;
  return containsTopicKeyword(option, topic);
};

const validateMcqItem = (item, topic) => {
  if (!item || typeof item.question !== 'string' || !item.question.trim()) return false;
  if (!Array.isArray(item.options) || item.options.length !== 4) return false;
  if (!item.options.every((option) => isValidOption(option, topic))) return false;
  if (new Set(item.options.map((opt) => normalizeText(opt))).size !== 4) return false;
  if (typeof item.correctAnswer !== 'string' || !item.correctAnswer.trim()) return false;
  if (!item.options.includes(item.correctAnswer)) return false;
  if (typeof item.explanation !== 'string' || !item.explanation.trim()) return false;
  if (PLACEHOLDER_PATTERNS.some((pattern) => normalizeText(item.explanation).includes(pattern))) return false;
  return containsTopicKeyword(item.question + ' ' + item.options.join(' '), topic);
};

const validateMcqs = (mcqs, topic, count = 5) => {
  if (!Array.isArray(mcqs) || mcqs.length !== count) return false;
  return mcqs.every((item) => validateMcqItem(item, topic));
};

const buildDefaultMcQs = (topic, count = 5) => {
  const sanitizedTopic = String(topic || 'the topic').trim();
  const topicLabel = sanitizedTopic.replace(/\s+/g, ' ');

  const templates = [
    {
      question: `Which statement best describes ${topicLabel}?`,
      options: [
        `${topicLabel} is used to process input and produce the correct output for a program.`,
        `${topicLabel} is a way to store program files on disk.`,
        `${topicLabel} is a type of loop that repeats until a condition is false.`,
        `${topicLabel} is a method for drawing graphics on the screen.`,
      ],
      correctAnswer: `${topicLabel} is used to process input and produce the correct output for a program.`,
      explanation: `This explains the core purpose of ${topicLabel} and helps the student connect the concept to program behavior.`,
    },
    {
      question: `What does ${topicLabel} typically enable in a program?`,
      options: [
        `It enables the program to receive data, process it, and respond correctly.`,
        `It enables the program to compile without syntax errors.`,
        `It enables the program to store large files efficiently.`,
        `It enables the program to create user interface elements.`,
      ],
      correctAnswer: `It enables the program to receive data, process it, and respond correctly.`,
      explanation: `The correct choice highlights how ${topicLabel} supports meaningful program interaction.`,
    },
    {
      question: `Which example is most likely associated with ${topicLabel}?`,
      options: [
        `Reading user input and showing a response based on it.`,
        `Allocating memory for a linked list.`,
        `Handling a class inheritance relationship.`,
        `Sorting an array of numbers using merge sort.`,
      ],
      correctAnswer: `Reading user input and showing a response based on it.`,
      explanation: `This option directly relates ${topicLabel} to a typical programming task.`,
    },
    {
      question: `Why must ${topicLabel} be clearly defined in an exam question?`,
      options: [
        `So the student can apply the concept to real input/output scenarios.`,
        `So the student can memorize unrelated syntax.`,
        `So the student can avoid using arrays.`,
        `So the student can ignore program logic.`,
      ],
      correctAnswer: `So the student can apply the concept to real input/output scenarios.`,
      explanation: `The explanation makes it clear that the topic is about applying knowledge, not just recalling a label.`,
    },
    {
      question: `Which phrase describes how ${topicLabel} helps exam preparation?`,
      options: [
        `It reinforces how programs use input and output to interact with users.`,
        `It teaches how to write function documentation.`,
        `It explains object creation and inheritance.`,
        `It shows how to manage database connections.`,
      ],
      correctAnswer: `It reinforces how programs use input and output to interact with users.`,
      explanation: `This teaches the learner why the topic matters in a practical exam context.`,
    },
  ];

  return templates.slice(0, count).map((item) => ({
    question: item.question,
    options: item.options,
    correctAnswer: item.correctAnswer,
    explanation: item.explanation,
  }));
};

module.exports = {
  validateMcqs,
  buildDefaultMcQs,
};
