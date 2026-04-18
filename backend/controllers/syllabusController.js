const dataStore = require('../services/dataStore');
const prioritizationService = require('../services/prioritizationService');

exports.uploadSyllabus = async (req, res) => {
  try {
    const { syllabus, availableTime, examType, userId } = req.body;

    const prioritizedTopics = prioritizationService.analyzeSyllabus(
      syllabus,
      examType
    );

    const session = await dataStore.saveSession({
      userId: userId || 'user_' + Date.now(),
      syllabus,
      availableTime,
      examType,
      topicPriority: prioritizedTopics,
    });

    res.json({
      success: true,
      sessionId: session._id || session.id,
      topicPriority: prioritizedTopics,
      message: '✅ Syllabus uploaded successfully',
    });
  } catch (error) {
    console.error('Error uploading syllabus:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getSyllabus = async (req, res) => {
  try {
    const session = await dataStore.findSessionById(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};