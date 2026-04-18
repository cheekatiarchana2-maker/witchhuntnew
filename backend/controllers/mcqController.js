const dataStore = require('../services/dataStore');
const googleAIService = require('../services/googleAIService');
const AnalysisService = require('../services/analysisService');

// Toggle between Groq (free, fast) and Google AI (free)
const aiService = googleAIService; // Change to googleAIService if you want

exports.generateMCQs = async (req, res) => {
  try {
    const { sessionId, topicName, count = 5 } = req.body;

    console.log(`📚 Generating MCQs for topic: ${topicName}`);
    const mcqs = await aiService.generateMCQs(topicName, count);

    res.json({
      success: true,
      topic: topicName,
      mcqs,
      totalQuestions: mcqs.length,
      aiProvider: 'Groq (Free)', // Shows which AI is being used
    });
  } catch (error) {
    console.error('MCQ Generation Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.submitAnswers = async (req, res) => {
  try {
    const { sessionId, responses } = req.body;

    const session = await dataStore.findSessionById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const savedResponses = await dataStore.insertResponses(
      responses.map((r) => ({
        sessionId,
        ...r,
      }))
    );

    const weaknessScores = AnalysisService.calculateWeaknessScores(
      savedResponses
    );

    await dataStore.updateSession(sessionId, {
      weaknessScores,
      mcqResponses: responses.reduce((acc, r) => {
        acc[r.questionId] = r;
        return acc;
      }, {}),
    });

    res.json({
      success: true,
      weaknessScores,
      performance: AnalysisService.generatePerformanceReport(savedResponses),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProgress = async (req, res) => {
  try {
    const responses = await dataStore.findResponses({ sessionId: req.params.sessionId });
    const totalAnswered = responses.length;
    const correctAnswers = responses.filter((r) => r.isCorrect).length;

    res.json({
      totalAnswered,
      correctAnswers,
      accuracy: totalAnswered > 0 ? (correctAnswers / totalAnswered) * 100 : 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};