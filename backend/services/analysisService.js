class AnalysisService {
  calculateWeaknessScores(responses) {
    const topicStats = {};

    responses.forEach((response) => {
      if (!topicStats[response.topicId]) {
        topicStats[response.topicId] = {
          total: 0,
          correct: 0,
          incorrect: 0,
        };
      }

      topicStats[response.topicId].total += 1;
      if (response.isCorrect) {
        topicStats[response.topicId].correct += 1;
      } else {
        topicStats[response.topicId].incorrect += 1;
      }
    });

    const weaknessScores = {};
    Object.entries(topicStats).forEach(([topicId, stats]) => {
      const accuracy = stats.total > 0 ? stats.correct / stats.total : 0;
      weaknessScores[topicId] = 1 - accuracy;
    });

    return weaknessScores;
  }

  identifyWeakAreas(weaknessScores, threshold = 0.4) {
    return Object.entries(weaknessScores)
      .filter(([_, score]) => score > threshold)
      .map(([topicId, score]) => ({
        topicId,
        weaknessScore: Math.round(score * 100),
        recommendation: score > 0.7 ? 'Critical' : 'High Priority',
      }))
      .sort((a, b) => b.weaknessScore - a.weaknessScore);
  }

  generatePerformanceReport(responses) {
    const totalQuestions = responses.length;
    const correctAnswers = responses.filter((r) => r.isCorrect).length;
    const accuracy = (correctAnswers / totalQuestions) * 100;

    return {
      totalQuestions,
      correctAnswers,
      incorrectAnswers: totalQuestions - correctAnswers,
      accuracy: Math.round(accuracy),
      timePerQuestion: 'N/A',
    };
  }
}

module.exports = new AnalysisService();