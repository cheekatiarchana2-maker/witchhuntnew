const dataStore = require('../services/dataStore');
const AnalysisService = require('../services/analysisService');

exports.getWeakAreas = async (req, res) => {
  try {
    const responses = await dataStore.findResponses({
      sessionId: req.params.sessionId,
    });

    const weaknessScores = AnalysisService.calculateWeaknessScores(responses);
    const weakAreas = AnalysisService.identifyWeakAreas(weaknessScores);

    res.json({
      success: true,
      weakAreas,
      totalTopicsCovered: Object.keys(weaknessScores).length,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getTopicPerformance = async (req, res) => {
  try {
    const responses = await dataStore.findResponses({
      sessionId: req.params.sessionId,
    });

    const performance = {};
    responses.forEach((r) => {
      if (!performance[r.topicId]) {
        performance[r.topicId] = { correct: 0, total: 0 };
      }
      performance[r.topicId].total += 1;
      if (r.isCorrect) performance[r.topicId].correct += 1;
    });

    res.json({
      success: true,
      topicPerformance: Object.entries(performance).map(([topic, data]) => ({
        topic,
        accuracy: Math.round((data.correct / data.total) * 100),
        attemptedQuestions: data.total,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};