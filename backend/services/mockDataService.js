const mockExamData = {
  CBSE: {
    Physics: {
      topics: [
        { name: 'Mechanics', marks: 30, frequency: 0.95, difficulty: 0.8 },
        { name: 'Thermodynamics', marks: 15, frequency: 0.85, difficulty: 0.7 },
        { name: 'Waves', marks: 15, frequency: 0.75, difficulty: 0.6 },
        { name: 'Optics', marks: 20, frequency: 0.88, difficulty: 0.75 },
        { name: 'Modern Physics', marks: 20, frequency: 0.82, difficulty: 0.85 },
      ],
    },
    Chemistry: {
      topics: [
        { name: 'Organic Chemistry', marks: 25, frequency: 0.92, difficulty: 0.85 },
        { name: 'Inorganic Chemistry', marks: 25, frequency: 0.88, difficulty: 0.7 },
        { name: 'Physical Chemistry', marks: 30, frequency: 0.95, difficulty: 0.8 },
        { name: 'Biomolecules', marks: 20, frequency: 0.70, difficulty: 0.65 },
      ],
    },
    Biology: {
      topics: [
        { name: 'Cell Biology', marks: 20, frequency: 0.94, difficulty: 0.7 },
        { name: 'Genetics', marks: 18, frequency: 0.90, difficulty: 0.8 },
        { name: 'Ecology', marks: 15, frequency: 0.82, difficulty: 0.65 },
        { name: 'Anatomy', marks: 22, frequency: 0.92, difficulty: 0.75 },
      ],
    },
  },
  JEE: {
    Physics: {
      topics: [
        { name: 'Mechanics', marks: 40, frequency: 0.98, difficulty: 0.95 },
        { name: 'Electromagnetism', marks: 35, frequency: 0.96, difficulty: 0.90 },
        { name: 'Modern Physics', marks: 25, frequency: 0.85, difficulty: 0.88 },
      ],
    },
    Chemistry: {
      topics: [
        { name: 'Organic Chemistry', marks: 35, frequency: 0.95, difficulty: 0.90 },
        { name: 'Physical Chemistry', marks: 40, frequency: 0.98, difficulty: 0.92 },
        { name: 'Inorganic Chemistry', marks: 25, frequency: 0.88, difficulty: 0.80 },
      ],
    },
    Mathematics: {
      topics: [
        { name: 'Calculus', marks: 40, frequency: 0.99, difficulty: 0.95 },
        { name: 'Algebra', marks: 35, frequency: 0.97, difficulty: 0.88 },
        { name: 'Trigonometry', marks: 25, frequency: 0.90, difficulty: 0.80 },
      ],
    },
  },
  NEET: {
    Biology: {
      topics: [
        { name: 'Cell Biology', marks: 20, frequency: 0.94, difficulty: 0.7 },
        { name: 'Genetics', marks: 18, frequency: 0.90, difficulty: 0.8 },
        { name: 'Ecology', marks: 15, frequency: 0.82, difficulty: 0.65 },
        { name: 'Anatomy', marks: 22, frequency: 0.92, difficulty: 0.75 },
      ],
    },
    Chemistry: {
      topics: [
        { name: 'Organic Chemistry', marks: 30, frequency: 0.92, difficulty: 0.85 },
        { name: 'Physical Chemistry', marks: 35, frequency: 0.95, difficulty: 0.80 },
        { name: 'Inorganic Chemistry', marks: 35, frequency: 0.90, difficulty: 0.75 },
      ],
    },
  },
};

const calculateWeightage = (topic) => {
  const markWeight = (topic.marks / 100) * 0.4;
  const frequencyWeight = topic.frequency * 0.4;
  const difficultyWeight = topic.difficulty * 0.2;
  return markWeight + frequencyWeight + difficultyWeight;
};

const getPrioritizedTopics = (examType, subject) => {
  const topics = mockExamData[examType]?.[subject]?.topics || [];

  return topics
    .map((topic) => ({
      ...topic,
      weightage: calculateWeightage(topic),
    }))
    .sort((a, b) => b.weightage - a.weightage);
};

module.exports = {
  mockExamData,
  getPrioritizedTopics,
};