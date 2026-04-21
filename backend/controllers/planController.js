const dataStore = require('../services/dataStore');
const PrioritizationService = require('../services/prioritizationService');

exports.generatePlan = async (req, res) => {
  try {
    const { sessionId, lastMinute = false } = req.body;

    const session = await dataStore.findSessionById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const studyPlan = PrioritizationService.generateStudyPlan(
      session.topicPriority,
      session.availableTime,
      session.weaknessScores || {},
      { lastMinute }
    );

    await dataStore.updateSession(sessionId, { studyPlan });

    res.json({
      success: true,
      studyPlan,
      summary: {
        totalTopics: studyPlan.length,
        totalHoursAllocated: studyPlan.reduce((sum, p) => sum + p.allocatedTime, 0),
        lastMinute,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getPlan = async (req, res) => {
  try {
    const session = await dataStore.findSessionById(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session.studyPlan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};