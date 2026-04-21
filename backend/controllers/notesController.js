const googleAIService = require('../services/googleAIService');

// Use Groq by default
const aiService = googleAIService;

exports.getRevisionNotes = async (req, res) => {
  try {
    const { topic } = req.query;
    console.log(`📝 Generating revision notes for: ${topic}`);
    const notes = await aiService.generateRevisionNotes(topic);

    res.json({
      success: true,
      topic,
      notes,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getLastMinuteNotes = async (req, res) => {
  try {
    const { topics } = req.query;
    const topicsArray = topics.split(',');

    console.log(`⚡ Generating last-minute notes for: ${topicsArray}`);

    const notes = await Promise.all(
      topicsArray.map(async (topic) => {
        const content = await aiService.generateRevisionNotes(topic.trim());
        const shortNotes = content.split('\n').slice(0, 5).join('\n');
        return { topic: topic.trim(), notes: shortNotes };
      })
    );

    res.json({
      success: true,
      notes,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getExplanation = async (req, res) => {
  try {
    const { topic, difficulty = 'simple' } = req.query;
    console.log(`🎓 Generating explanation for: ${topic}`);
    const explanation = await aiService.generateExplanation(topic, difficulty);

    res.json({
      success: true,
      topic,
      explanation,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getNotesSummary = async (req, res) => {
  try {
    const { topic, notesText } = req.body;
    console.log(`📝 Generating notes summary for: ${topic} (uploaded notes: ${Boolean(notesText)})`);

    if (notesText && notesText.trim()) {
      const summary = await aiService.summarizeNotes(topic, notesText);
      return res.json({
        success: true,
        topic,
        summary,
        source: 'uploaded-notes',
      });
    }

    const notes = await aiService.generateRevisionNotes(topic);
    res.json({
      success: true,
      topic,
      notes,
      source: 'generated',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAudio = async (req, res) => {
  try {
    const { text } = req.query;
    res.json({
      success: true,
      message: 'Audio generation ready',
      note: 'TTS implemented on frontend using Web Speech API',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};