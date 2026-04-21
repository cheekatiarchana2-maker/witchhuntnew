const { getPrioritizedTopics, mockExamData } = require('./mockDataService');

class PrioritizationService {
  analyzeSyllabus(syllabus, examType) {
    let parsedSyllabus = typeof syllabus === 'string'
      ? this.parseSyllabus(syllabus)
      : syllabus;

    const prioritizedTopics = [];

    if (examType && ['CBSE', 'JEE', 'NEET'].includes(examType)) {
      const subjects = Object.keys(mockExamData[examType] || {});
      subjects.forEach((subject) => {
        const topics = getPrioritizedTopics(examType, subject).map((topic) => ({
          ...topic,
          reason: this.buildReason(topic),
        }));

        prioritizedTopics.push({
          subject,
          topics,
        });
      });
    } else {
      parsedSyllabus.forEach((topic) => {
        topic.weightage = 0.5 + Math.random() * 0.5;
        topic.difficulty = topic.difficulty ?? Math.random();
        topic.marks = topic.marks ?? 5 + Math.random() * 15;
        topic.reason = this.buildReason(topic);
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
      .split(/[\n,]/g)
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((name, idx) => ({
        id: `topic-${idx}`,
        name,
        marks: 5 + Math.random() * 15,
        difficulty: Math.random(),
        weightage: 0.5 + Math.random() * 0.5,
        reason: 'High impact topic for the final exam',
      }));
    return topics;
  }

  buildReason(topic) {
    if (topic.frequency != null) {
      return topic.frequency > 0.75
        ? 'High frequency in past exams'
        : 'Important fundamentals that appear often';
    }

    const difficultyLabel = topic.difficulty >= 0.7 ? 'a challenging chapter' : 'a high-yield chapter';
    return `Requires focused review because it is ${difficultyLabel}.`;
  }

  generateStudyPlan(prioritizedTopics, availableHours, weaknessScores = {}, options = {}) {
    const { lastMinute = false } = options;

    const flatTopics = prioritizedTopics.flatMap((group) =>
      group.topics.map((topic) => ({
        ...topic,
        subject: group.subject,
      }))
    );

    const planTopics = flatTopics.map((topic) => {
      const weaknessScore = weaknessScores[topic.name] || 0;
      const normalizedPriority = Math.min(
        1,
        topic.weightage * 0.75 + (topic.difficulty || 0.5) * 0.15 + weaknessScore * 0.2
      );
      const timeWeight = 1 + normalizedPriority * 1.2 + weaknessScore * 0.8;
      const weaknessStatus = weaknessScore === 0 ? 'Not Attempted' : weaknessScore < 0.4 ? 'Medium' : 'Weak';

      return {
        ...topic,
        priorityScore: Number(normalizedPriority.toFixed(2)),
        weaknessScore: Number(weaknessScore.toFixed(2)),
        weaknessStatus,
        timeWeight,
        priorityBadge: normalizedPriority >= 0.9 ? 'High' : normalizedPriority >= 0.7 ? 'Medium' : 'Low',
        reason: topic.reason || this.buildReason(topic),
      };
    });

    const sortedTopics = planTopics.sort((a, b) => b.priorityScore - a.priorityScore);
    const selectedTopics = lastMinute ? sortedTopics.slice(0, 3) : sortedTopics;
    const effectiveHours = lastMinute ? Math.max(1, availableHours * 0.7) : availableHours;
    const totalWeight = selectedTopics.reduce((sum, t) => sum + t.timeWeight, 0) || 1;

    const rawPlan = selectedTopics.map((topic) => {
      let allocatedTime = (topic.timeWeight / totalWeight) * effectiveHours;
      if (lastMinute) allocatedTime = Math.max(0.5, allocatedTime * 0.85);
      allocatedTime = Number(allocatedTime.toFixed(1));

      return {
        topic: topic.name,
        subject: topic.subject,
        priorityScore: topic.priorityScore,
        weaknessScore: topic.weaknessScore,
        weaknessStatus: topic.weaknessStatus,
        recommendedTime: allocatedTime,
        allocatedTime,
        priorityBadge: topic.priorityBadge,
        reason: topic.reason,
        status: 'Not Attempted',
        lastMinuteNotes: lastMinute
          ? `Capture the key formulas and shortcuts for ${topic.name}.`
          : `Review this topic early because it influences multiple questions.`,
      };
    });

    const totalAllocated = rawPlan.reduce((sum, item) => sum + item.allocatedTime, 0);
    if (totalAllocated > effectiveHours) {
      const scale = effectiveHours / totalAllocated;
      return rawPlan.map((item) => ({
        ...item,
        recommendedTime: Number(Math.max(0.5, item.recommendedTime * scale).toFixed(1)),
      }));
    }

    return rawPlan;
  }
}

module.exports = new PrioritizationService();