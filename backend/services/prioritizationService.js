const { getPrioritizedTopics, mockExamData } = require('./mockDataService');

class PrioritizationService {
  analyzeSyllabus(syllabus, examType) {
    let parsedSyllabus = typeof syllabus === 'string'
      ? this.parseSyllabus(syllabus)
      : syllabus;

    const prioritizedTopics = [];

    // Only use mock data if exam type is in predefined list (CBSE, JEE, NEET)
    if (examType && ['CBSE', 'JEE', 'NEET'].includes(examType)) {
      const subjects = Object.keys(mockExamData[examType] || {});
      subjects.forEach((subject) => {
        const topics = getPrioritizedTopics(examType, subject);
        prioritizedTopics.push({
          subject,
          topics,
        });
      });
    } else {
      // For custom exams (Other option) or any non-predefined exam type, use user's syllabus
      parsedSyllabus.forEach((topic) => {
        topic.weightage = 0.5 + Math.random() * 0.5;
      });
      prioritizedTopics.push({
        subject: examType || 'Custom',
        topics: parsedSyllabus.sort((a, b) => b.weightage - a.weightage),
      });
    }

    return prioritizedTopics;
  }

  parseSyllabus(syllabusText) {
    const topics = syllabusText
      .split(/[,\n]/g)
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((name, idx) => ({
        id: `topic-${idx}`,
        name,
        marks: 5 + Math.random() * 15,
        difficulty: Math.random(),
        weightage: 0.5 + Math.random() * 0.5,
      }));
    return topics;
  }

  generateStudyPlan(prioritizedTopics, availableHours, weaknessScores = {}) {
    const studyPlan = [];
    let hoursRemaining = availableHours;

    prioritizedTopics.forEach((subjectGroup) => {
      subjectGroup.topics.forEach((topic) => {
        const baseTime = (topic.marks / 100) * availableHours;
        const weaknessScore = weaknessScores[topic.name] || 0;
        const adjustedTime = baseTime * (1 + weaknessScore * 0.5);

        if (hoursRemaining > 0) {
          const allocatedTime = Math.min(adjustedTime, hoursRemaining);
          studyPlan.push({
            topic: topic.name,
            subject: subjectGroup.subject,
            allocatedTime: Math.round(allocatedTime * 10) / 10,
            priority: topic.weightage,
            status: 'pending',
          });
          hoursRemaining -= allocatedTime;
        }
      });
    });

    return studyPlan;
  }
}

module.exports = new PrioritizationService();