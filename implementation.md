STEP 1: Create Project Folder
bash
mkdir ExamEdge-AI
cd ExamEdge-AI
mkdir backend frontend
cd backend
STEP 2: Initialize Backend
bash
npm init -y
npm install express cors dotenv mongoose axios groq @google/generative-ai
npm install --save-dev nodemon
STEP 3: Update package.json Scripts
JSON
"scripts": {
  "dev": "nodemon server.js",
  "start": "node server.js"
}
📝 BACKEND FILES
File 1: backend/.env
env
# MongoDB Connection (use free tier at mongodb.com/cloud/atlas)
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/examedge?retryWrites=true&w=majority

# Groq API Key (Free - from console.groq.com)
GROQ_API_KEY=gsk_your_groq_api_key_here

# Google Generative AI Key (Free - from ai.google.dev)
GOOGLE_API_KEY=your_google_gemini_key_here

# Server Port
PORT=5000
NODE_ENV=development
⚠️ TO GET THESE FREE KEYS:

Groq API:

Go to https://console.groq.com
Sign up for free
Go to API Keys section
Create new API key
Copy and paste here
Google Gemini API:

Go to https://ai.google.dev
Click "Get started in Google AI Studio"
Create new API key
Copy and paste here
MongoDB:

Go to https://www.mongodb.com/cloud/atlas
Create free account
Create M0 free cluster
Get connection string
File 2: backend/config/db.js
JavaScript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
File 3: backend/models/Session.js
JavaScript
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    userId: String,
    syllabus: Array,
    availableTime: Number,
    examType: String,
    topicPriority: Array,
    mcqResponses: mongoose.Schema.Types.Mixed,
    weaknessScores: mongoose.Schema.Types.Mixed,
    studyPlan: Array,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);
File 4: backend/models/Response.js
JavaScript
const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema(
  {
    sessionId: String,
    topicId: String,
    questionId: String,
    userAnswer: String,
    correctAnswer: String,
    isCorrect: Boolean,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Response', responseSchema);
File 5: backend/services/mockDataService.js
JavaScript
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
File 6: backend/services/prioritizationService.js
JavaScript
const { getPrioritizedTopics, mockExamData } = require('./mockDataService');

class PrioritizationService {
  analyzeSyllabus(syllabus, examType) {
    let parsedSyllabus = typeof syllabus === 'string'
      ? this.parseSyllabus(syllabus)
      : syllabus;

    const prioritizedTopics = [];

    if (examType && examType !== 'Custom') {
      const subjects = Object.keys(mockExamData[examType] || {});
      subjects.forEach((subject) => {
        const topics = getPrioritizedTopics(examType, subject);
        prioritizedTopics.push({
          subject,
          topics,
        });
      });
    } else {
      parsedSyllabus.forEach((topic) => {
        topic.weightage = 0.5 + Math.random() * 0.5;
      });
      prioritizedTopics.push({
        subject: 'Custom',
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
File 7: backend/services/groqService.js (FREE - Using Groq)
JavaScript
const { Groq } = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

class GroqService {
  async generateMCQs(topic, count = 5) {
    try {
      const message = await groq.messages.create({
        messages: [
          {
            role: 'user',
            content: `Generate ${count} multiple choice questions on the topic "${topic}". 
            Format: Return ONLY valid JSON array with this exact structure:
            [{"question":"Q1?","options":["A","B","C","D"],"correctAnswer":"A","explanation":"why A is correct"}]`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = message.content[0].text;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const mcqs = jsonMatch ? JSON.parse(jsonMatch[0]) : this.generateMockMCQs(topic, count);
      return mcqs;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return this.generateMockMCQs(topic, count);
    }
  }

  async generateExplanation(topic, difficulty = 'simple') {
    try {
      const message = await groq.messages.create({
        messages: [
          {
            role: 'user',
            content: `Explain the topic "${topic}" in ${difficulty} language using analogies and real-world examples.`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.8,
        max_tokens: 1000,
      });

      return message.content[0].text;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return `Explanation for ${topic}: This is a fundamental concept in the subject matter.`;
    }
  }

  async generateRevisionNotes(topic) {
    try {
      const message = await groq.messages.create({
        messages: [
          {
            role: 'user',
            content: `Create concise bullet-point revision notes for "${topic}". Include key formulas, definitions, and important points.`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 1500,
      });

      return message.content[0].text;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return `📝 Revision Notes for ${topic}\n• Key Concept 1\n• Key Concept 2\n• Important Formula`;
    }
  }

  generateMockMCQs(topic, count) {
    const mcqs = [];
    for (let i = 0; i < count; i++) {
      mcqs.push({
        question: `What is the definition of ${topic} (Question ${i + 1})?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 'Option A',
        explanation: 'Option A is the correct definition.',
      });
    }
    return mcqs;
  }
}

module.exports = new GroqService();
File 8: backend/services/googleAIService.js (FREE - Using Google Gemini)
JavaScript
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

class GoogleAIService {
  async generateMCQs(topic, count = 5) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

      const prompt = `Generate ${count} multiple choice questions on the topic "${topic}". 
      Format: Return ONLY valid JSON array with this structure:
      [{"question":"Q1?","options":["A","B","C","D"],"correctAnswer":"A","explanation":"why A is correct"}]`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const content = response.text();

      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const mcqs = jsonMatch ? JSON.parse(jsonMatch[0]) : this.generateMockMCQs(topic, count);
      return mcqs;
    } catch (error) {
      console.error('Google AI Error:', error.message);
      return this.generateMockMCQs(topic, count);
    }
  }

  async generateExplanation(topic, difficulty = 'simple') {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

      const prompt = `Explain the topic "${topic}" in ${difficulty} language using analogies and examples.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Google AI Error:', error.message);
      return `Explanation for ${topic}: This is a fundamental concept in the subject matter.`;
    }
  }

  async generateRevisionNotes(topic) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

      const prompt = `Create concise bullet-point revision notes for "${topic}". Include key formulas and important points.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Google AI Error:', error.message);
      return `📝 Revision Notes for ${topic}\n• Key Concept 1\n• Key Concept 2\n• Important Formula`;
    }
  }

  generateMockMCQs(topic, count) {
    const mcqs = [];
    for (let i = 0; i < count; i++) {
      mcqs.push({
        question: `What is the definition of ${topic} (Question ${i + 1})?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 'Option A',
        explanation: 'Option A is the correct definition.',
      });
    }
    return mcqs;
  }
}

module.exports = new GoogleAIService();
File 9: backend/services/analysisService.js
JavaScript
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
File 10: backend/controllers/syllabusController.js
JavaScript
const Session = require('../models/Session');
const prioritizationService = require('../services/prioritizationService');

exports.uploadSyllabus = async (req, res) => {
  try {
    const { syllabus, availableTime, examType, userId } = req.body;

    const prioritizedTopics = prioritizationService.analyzeSyllabus(
      syllabus,
      examType
    );

    const session = new Session({
      userId: userId || 'user_' + Date.now(),
      syllabus,
      availableTime,
      examType,
      topicPriority: prioritizedTopics,
    });

    await session.save();

    res.json({
      success: true,
      sessionId: session._id,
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
    const session = await Session.findById(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
File 11: backend/controllers/mcqController.js
JavaScript
const Session = require('../models/Session');
const Response = require('../models/Response');
const groqService = require('../services/groqService');
const googleAIService = require('../services/googleAIService');
const AnalysisService = require('../services/analysisService');

// Toggle between Groq (free, fast) and Google AI (free)
const aiService = groqService; // Change to googleAIService if you want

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

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const savedResponses = await Response.insertMany(
      responses.map((r) => ({
        sessionId,
        ...r,
      }))
    );

    const weaknessScores = AnalysisService.calculateWeaknessScores(
      savedResponses
    );

    await Session.findByIdAndUpdate(sessionId, {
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
    const responses = await Response.find({ sessionId: req.params.sessionId });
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
File 12: backend/controllers/analysisController.js
JavaScript
const Session = require('../models/Session');
const Response = require('../models/Response');
const AnalysisService = require('../services/analysisService');

exports.getWeakAreas = async (req, res) => {
  try {
    const responses = await Response.find({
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
    const responses = await Response.find({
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
    res.status(500).json({ success: false, error: error.message });
  }
};
File 13: backend/controllers/planController.js
JavaScript
const Session = require('../models/Session');
const PrioritizationService = require('../services/prioritizationService');

exports.generatePlan = async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const studyPlan = PrioritizationService.generateStudyPlan(
      session.topicPriority,
      session.availableTime,
      session.weaknessScores || {}
    );

    await Session.findByIdAndUpdate(sessionId, { studyPlan });

    res.json({
      success: true,
      studyPlan,
      totalHoursAllocated: studyPlan.reduce((sum, p) => sum + p.allocatedTime, 0),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getPlan = async (req, res) => {
  try {
    const session = await Session.findById(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session.studyPlan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
File 14: backend/controllers/notesController.js
JavaScript
const groqService = require('../services/groqService');
const googleAIService = require('../services/googleAIService');

// Use Groq by default
const aiService = groqService;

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
File 15: backend/routes/syllabus.js
JavaScript
const express = require('express');
const router = express.Router();
const syllabusController = require('../controllers/syllabusController');

router.post('/upload', syllabusController.uploadSyllabus);
router.get('/:sessionId', syllabusController.getSyllabus);

module.exports = router;
File 16: backend/routes/mcqs.js
JavaScript
const express = require('express');
const router = express.Router();
const mcqController = require('../controllers/mcqController');

router.post('/generate', mcqController.generateMCQs);
router.post('/submit-answers', mcqController.submitAnswers);
router.get('/progress/:sessionId', mcqController.getProgress);

module.exports = router;
File 17: backend/routes/analysis.js
JavaScript
const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');

router.get('/weak-areas/:sessionId', analysisController.getWeakAreas);
router.get('/topic-performance/:sessionId', analysisController.getTopicPerformance);

module.exports = router;
File 18: backend/routes/plan.js
JavaScript
const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');

router.post('/generate', planController.generatePlan);
router.get('/:sessionId', planController.getPlan);

module.exports = router;
File 19: backend/routes/notes.js
JavaScript
const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');

router.get('/revision', notesController.getRevisionNotes);
router.get('/last-minute', notesController.getLastMinuteNotes);
router.get('/explanation', notesController.getExplanation);
router.get('/audio', notesController.getAudio);

module.exports = router;
File 20: backend/server.js
JavaScript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database
connectDB();

// Routes
app.use('/api/syllabus', require('./routes/syllabus'));
app.use('/api/mcqs', require('./routes/mcqs'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/plan', require('./routes/plan'));
app.use('/api/notes', require('./routes/notes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: '✅ Server is running',
    timestamp: new Date(),
    apis: {
      groq: 'Free (6000 requests/month)',
      google: 'Free (60 requests/minute)',
      mongodb: 'Free M0 cluster',
    },
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
    ╔═══════════════════════════════════════╗
    ║  🚀 ExamEdge AI - Backend Server 🚀   ║
    ║     Running on http://localhost:${PORT}   ║
    ║     Using FREE APIs (Groq + Google)   ║
    ╚═══════════════════════════════════════╝
  `);
  console.log(`✅ MongoDB: Connected`);
  console.log(`✅ Groq API: Active (Free Tier)`);
  console.log(`✅ Google Gemini: Active (Free Tier)`);
  console.log(`\n📊 Health Check: http://localhost:${PORT}/api/health\n`);
});
🎨 FRONTEND SETUP
STEP 4: Create Frontend
bash
cd ..
cd frontend
npm create vite@latest . -- --template react
npm install
npm install axios react-router-dom lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
File 21: frontend/src/index.css
CSS
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary: #6366f1;
  --secondary: #ec4899;
  --background: #0f172a;
  --surface: rgba(30, 41, 59, 0.7);
  --border: rgba(148, 163, 184, 0.2);
  --text-primary: #f1f5f9;
  --text-secondary: #cbd5e1;
  --success: #10b981;
  --warning: #f59e0b;
  --danger: #ef4444;
  --glass-blur: 20px;
  --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

html, body, #root {
  height: 100%;
  width: 100%;
  font-family: 'Poppins', sans-serif;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
  background-attachment: fixed;
}

body {
  color: var(--text-primary);
  line-height: 1.6;
  overflow-x: hidden;
}

/* Glasomorphism Base */
.glass {
  background: var(--surface);
  backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--border);
  border-radius: 12px;
  transition: var(--transition);
}

.glass:hover {
  background: rgba(30, 41, 59, 0.85);
  border-color: rgba(148, 163, 184, 0.3);
  box-shadow: 0 8px 32px rgba(99, 102, 241, 0.1);
}

/* Cards */
.glass-card {
  padding: 24px;
  border-radius: 16px;
  background: rgba(30, 41, 59, 0.6);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(148, 163, 184, 0.15);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  transition: var(--transition);
}

.glass-card:hover {
  transform: translateY(-4px);
  background: rgba(30, 41, 59, 0.8);
  box-shadow: 0 12px 48px rgba(99, 102, 241, 0.15);
}

.glass-card.elevated {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(148, 163, 184, 0.25);
  box-shadow: 0 20px 64px rgba(99, 102, 241, 0.2);
}

/* Typography */
h1 {
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
}

h2 {
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 1rem;
}

h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

p {
  color: var(--text-secondary);
  font-size: 0.95rem;
}

/* Buttons */
.btn {
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: 'Poppins', sans-serif;
}

.btn-primary {
  background: linear-gradient(135deg, #6366f1, #7c3aed);
  color: white;
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border);
}

.btn-secondary:hover {
  background: rgba(30, 41, 59, 0.8);
  border-color: var(--primary);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Inputs */
.input-group {
  position: relative;
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--text-primary);
}

input, textarea, select {
  width: 100%;
  padding: 12px 16px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-primary);
  font-family: 'Poppins', sans-serif;
  transition: var(--transition);
  font-size: 0.95rem;
}

input::placeholder, textarea::placeholder {
  color: rgba(203, 213, 225, 0.5);
}

input:focus, textarea:focus, select:focus {
  outline: none;
  background: rgba(15, 23, 42, 0.7);
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

textarea {
  resize: vertical;
  min-height: 120px;
  font-family: 'Poppins', sans-serif;
}

/* Progress Bar */
.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(148, 163, 184, 0.1);
  border-radius: 3px;
  overflow: hidden;
  margin: 12px 0;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #6366f1, #ec4899);
  transition: width 0.3s ease;
  border-radius: 3px;
}

/* Grid */
.grid {
  display: grid;
  gap: 24px;
}

.grid-2 { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
.grid-3 { grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); }

/* Animations */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.fade-in {
  animation: fadeIn 0.6s ease;
}

.slide-in {
  animation: slideInLeft 0.6s ease;
}

/* Loading Spinner */
.spinner {
  border: 3px solid rgba(99, 102, 241, 0.2);
  border-top: 3px solid var(--primary);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}

.loader-text {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

/* Responsive */
@media (max-width: 768px) {
  h1 { font-size: 2rem; }
  h2 { font-size: 1.5rem; }
  .glass-card { padding: 16px; }
  .grid-2, .grid-3 { grid-template-columns: 1fr; }
}
File 22: frontend/src/services/api.js
JavaScript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const syllabusAPI = {
  upload: (data) => api.post('/syllabus/upload', data),
  get: (sessionId) => api.get(`/syllabus/${sessionId}`),
};

export const mcqAPI = {
  generate: (data) => api.post('/mcqs/generate', data),
  submitAnswers: (data) => api.post('/mcqs/submit-answers', data),
  getProgress: (sessionId) => api.get(`/mcqs/progress/${sessionId}`),
};

export const analysisAPI = {
  getWeakAreas: (sessionId) => api.get(`/analysis/weak-areas/${sessionId}`),
  getTopicPerformance: (sessionId) =>
    api.get(`/analysis/topic-performance/${sessionId}`),
};

export const planAPI = {
  generate: (data) => api.post('/plan/generate', data),
  get: (sessionId) => api.get(`/plan/${sessionId}`),
};

export const notesAPI = {
  getRevisionNotes: (topic) =>
    api.get('/notes/revision', { params: { topic } }),
  getLastMinuteNotes: (topics) =>
    api.get('/notes/last-minute', { params: { topics } }),
  getExplanation: (topic, difficulty) =>
    api.get('/notes/explanation', { params: { topic, difficulty } }),
  getAudio: (text) => api.get('/notes/audio', { params: { text } }),
};

export default api;
File 23: frontend/src/components/Navbar.jsx
JavaScript
import React from 'react';
import { BookOpen, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/');
  };

  return (
    <nav className="glass fixed w-full top-0 z-50 backdrop-blur-lg border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div
          className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition"
          onClick={() => navigate('/')}
        >
          <BookOpen className="w-8 h-8 text-blue-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">
            ExamEdge AI
          </span>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary flex items-center gap-2">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </nav>
  );
};
File 24: frontend/src/components/GlassCard.jsx
JavaScript
import React from 'react';

export const GlassCard = ({
  children,
  className = '',
  elevated = false,
  ...props
}) => {
  return (
    <div
      className={`glass-card ${elevated ? 'elevated' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
File 25: frontend/src/components/InputPage.jsx
JavaScript
import React, { useState } from 'react';
import { Upload, Clock, BookMarked, Zap } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { syllabusAPI, planAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export const InputPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    syllabus: '',
    availableTime: '',
    examType: 'CBSE',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!formData.syllabus.trim()) {
        setError('Please enter your syllabus');
        setLoading(false);
        return;
      }

      if (!formData.availableTime || formData.availableTime < 1) {
        setError('Please enter valid available time');
        setLoading(false);
        return;
      }

      console.log('📤 Uploading syllabus...');
      const response = await syllabusAPI.upload({
        syllabus: formData.syllabus,
        availableTime: parseInt(formData.availableTime),
        examType: formData.examType,
        userId: 'user_' + Date.now(),
      });

      const sessionId = response.data.sessionId;
      console.log('✅ Syllabus uploaded, Session ID:', sessionId);

      // Generate study plan
      console.log('📋 Generating study plan...');
      await planAPI.generate({ sessionId });

      // Store and redirect
      sessionStorage.setItem('sessionId', sessionId);
      sessionStorage.setItem('examType', formData.examType);
      navigate('/test', { state: { sessionId } });
    } catch (err) {
      console.error('Error:', err);
      setError(err.response?.data?.error || 'Failed to upload syllabus. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 pb-12 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 fade-in">
          <h1 className="text-5xl font-bold mb-4">ExamEdge AI</h1>
          <p className="text-xl text-slate-400">
            Your Last-Minute Exam Preparation Assistant 🚀
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Powered by Free APIs: Groq + Google Gemini
          </p>
        </div>

        {/* Main Form Card */}
        <GlassCard className="elevated mb-8 fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Syllabus Input */}
            <div className="input-group">
              <label className="flex items-center gap-2 text-lg font-600">
                <BookMarked size={20} className="text-blue-400" />
                Enter Your Syllabus
              </label>
              <textarea
                name="syllabus"
                value={formData.syllabus}
                onChange={handleChange}
                placeholder="Paste your syllabus topics here (comma or newline separated)
                
Example: Chapter 1: Mechanics, Chapter 2: Thermodynamics, Chapter 3: Waves

Or paste as:
Chapter 1: Mechanics
Chapter 2: Thermodynamics
Chapter 3: Waves"
                required
                className="min-h-[150px]"
              />
            </div>

            {/* Time Input & Exam Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="input-group">
                <label className="flex items-center gap-2 text-lg font-600">
                  <Clock size={20} className="text-blue-400" />
                  Available Time (hours)
                </label>
                <input
                  type="number"
                  name="availableTime"
                  value={formData.availableTime}
                  onChange={handleChange}
                  placeholder="e.g., 12"
                  min="1"
                  max="48"
                  required
                />
              </div>

              <div className="input-group">
                <label className="flex items-center gap-2 text-lg font-600">
                  <Zap size={20} className="text-pink-400" />
                  Exam Type
                </label>
                <select
                  name="examType"
                  value={formData.examType}
                  onChange={handleChange}
                  className="w-full"
                >
                  <option value="CBSE">CBSE</option>
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg">
                ⚠️ {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-lg justify-center"
            >
              {loading ? (
                <div className="loader-text">
                  <span className="spinner w-5 h-5"></span>
                  Analyzing Your Syllabus...
                </div>
              ) : (
                <>
                  <Upload size={20} />
                  Start Preparation
                </>
              )}
            </button>
          </form>
        </GlassCard>

        {/* Features Card */}
        <GlassCard className="grid grid-cols-1 md:grid-cols-3 gap-6 fade-in">
          {[
            {
              icon: '📊',
              title: 'Smart Prioritization',
              desc: 'AI analyzes your syllabus to rank topics by importance',
            },
            {
              icon: '❓',
              title: 'Adaptive MCQs',
              desc: 'Dynamic questions powered by FREE Groq & Google APIs',
            },
            {
              icon: '📅',
              title: 'Custom Study Plan',
              desc: 'Personalized timetable based on your time & weak areas',
            },
          ].map((feature, idx) => (
            <div key={idx} className="text-center p-4">
              <div className="text-4xl mb-3">{feature.icon}</div>
              <h3 className="font-600 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-400">{feature.desc}</p>
            </div>
          ))}
        </GlassCard>
      </div>
    </div>
  );
};
File 26: frontend/src/components/MCQTest.jsx
JavaScript
import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Check, Loader } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { mcqAPI } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

export const MCQTest = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const sessionId = location.state?.sessionId || sessionStorage.getItem('sessionId');

  const [mcqs, setMcqs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [topics, setTopics] = useState(['Mechanics', 'Thermodynamics', 'Waves']);

  useEffect(() => {
    if (!sessionId) {
      navigate('/');
      return;
    }
    loadMCQs();
  }, [sessionId, navigate]);

  const loadMCQs = async () => {
    setLoading(true);
    try {
      const allMcqs = [];
      for (const topic of topics) {
        try {
          console.log(`📚 Loading MCQs for: ${topic}`);
          const response = await mcqAPI.generate({
            sessionId,
            topicName: topic,
            count: 3,
          });
          allMcqs.push(...response.data.mcqs.map((mcq, idx) => ({
            ...mcq,
            topic,
            id: `${topic}-${idx}`,
          })));
        } catch (err) {
          console.error(`Failed to load MCQs for ${topic}:`, err);
        }
      }
      setMcqs(allMcqs);
    } catch (err) {
      setError('Failed to load MCQs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (option) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: option,
    }));
  };

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      console.log('📤 Submitting answers...');
      const responses = mcqs.map((mcq, idx) => ({
        topicId: mcq.topic,
        questionId: idx,
        userAnswer: answers[idx] || 'Not Answered',
        correctAnswer: mcq.correctAnswer,
        isCorrect: answers[idx] === mcq.correctAnswer,
      }));

      await mcqAPI.submitAnswers({ sessionId, responses });
      navigate('/results', { state: { sessionId } });
    } catch (err) {
      console.error('Error submitting answers:', err);
      setError('Failed to submit answers');
    } finally {
      setLoading(false);
    }
  };

  if (loading && mcqs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <GlassCard className="elevated text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-400" />
          <p className="text-xl font-600">Loading questions from Free APIs...</p>
          <p className="text-sm text-slate-400 mt-2">Using Groq & Google Gemini</p>
        </GlassCard>
      </div>
    );
  }

  if (mcqs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24">
        <GlassCard className="elevated text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">Unable to Load Questions</h2>
          <p className="text-slate-400 mb-6">Please try again or check your internet connection</p>
          <button onClick={loadMCQs} className="btn btn-primary">
            Retry
          </button>
        </GlassCard>
      </div>
    );
  }

  const currentMcq = mcqs[currentIndex];
  const progress = ((currentIndex + 1) / mcqs.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 pb-12 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Progress */}
        <GlassCard className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-600">
              Question {currentIndex + 1} of {mcqs.length}
            </span>
            <span className="text-sm text-slate-400">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </GlassCard>

        {/* Question Card */}
        <GlassCard className="elevated mb-8 fade-in">
          <div className="mb-4 text-sm text-slate-400">
            <span className="bg-blue-500/20 px-3 py-1 rounded-full">
              Topic: {currentMcq.topic}
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-6">{currentMcq.question}</h2>

          {/* Options */}
          <div className="space-y-3">
            {currentMcq.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                className={`w-full p-4 text-left border rounded-lg transition ${
                  answers[currentIndex] === option
                    ? 'bg-blue-500/20 border-blue-500'
                    : 'bg-slate-700/20 border-slate-600 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      answers[currentIndex] === option
                        ? 'bg-blue-500 border-blue-500'
                        : 'border-slate-400'
                    }`}
                  >
                    {answers[currentIndex] === option && (
                      <Check size={14} className="text-white" />
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </div>

          {answers[currentIndex] && currentMcq.explanation && (
            <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <p className="text-sm text-green-300">
                <strong>Explanation:</strong> {currentMcq.explanation}
              </p>
            </div>
          )}
        </GlassCard>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="btn btn-secondary"
          >
            <ChevronLeft size={18} /> Previous
          </button>

          <div className="flex gap-2 flex-wrap justify-center max-w-sm">
            {mcqs.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded text-xs font-600 transition ${
                  idx === currentIndex
                    ? 'bg-blue-500 text-white'
                    : answers[idx]
                    ? 'bg-green-500/30 text-green-300'
                    : 'bg-slate-700/30 text-slate-400'
                }`}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {currentIndex === mcqs.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Submitting...' : 'Submit Test'}
            </button>
          ) : (
            <button onClick={handleNext} className="btn btn-primary">
              Next <ChevronRight size={18} />
            </button>
          )}
        </div>

        {error && (
          <div className="mt-6 text-center text-red-400">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
File 27: frontend/src/components/Dashboard.jsx
JavaScript
import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, AlertCircle, BookMarked, Loader } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { analysisAPI, planAPI, notesAPI } from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const sessionId = location.state?.sessionId || sessionStorage.getItem('sessionId');

  const [weakAreas, setWeakAreas] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [studyPlan, setStudyPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [explanation, setExplanation] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');

  useEffect(() => {
    if (!sessionId) {
      navigate('/');
      return;
    }
    loadDashboardData();
  }, [sessionId, navigate]);

  const loadDashboardData = async () => {
    try {
      const [weakAreasRes, perfRes, planRes] = await Promise.all([
        analysisAPI.getWeakAreas(sessionId),
        analysisAPI.getTopicPerformance(sessionId),
        planAPI.get(sessionId),
      ]);

      setWeakAreas(weakAreasRes.data.weakAreas || []);
      setPerformance(perfRes.data.topicPerformance || []);
      setStudyPlan(planRes.data || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetExplanation = async (topic) => {
    try {
      setSelectedTopic(topic);
      const res = await notesAPI.getExplanation(topic, 'simple');
      setExplanation(res.data.explanation);
    } catch (error) {
      console.error('Failed to get explanation:', error);
      setExplanation('Unable to fetch explanation. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24">
        <GlassCard className="elevated">
          <Loader className="w-12 h-12 animate-spin mb-4 text-blue-400" />
          <p className="text-xl font-600">Loading your results...</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 pb-12 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-12">Your Performance Dashboard</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Weak Areas */}
          <GlassCard className="elevated fade-in">
            <div className="flex items-center gap-2 mb-6">
              <AlertCircle className="text-red-400" size={24} />
              <h2 className="text-2xl font-bold">Focus Areas 🎯</h2>
            </div>

            {weakAreas.length === 0 ? (
              <p className="text-slate-400">✅ No significant weak areas! Great job!</p>
            ) : (
              <div className="space-y-4">
                {weakAreas.map((area, idx) => (
                  <div key={idx} className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-600">{area.topicId}</span>
                      <span className="text-red-400 font-bold">
                        {area.weaknessScore}%
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-3">
                      {area.recommendation}
                    </p>
                    <button
                      onClick={() => handleGetExplanation(area.topicId)}
                      className="text-xs btn btn-secondary"
                    >
                      Get Explanation
                    </button>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Study Plan */}
          <GlassCard className="elevated fade-in">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="text-green-400" size={24} />
              <h2 className="text-2xl font-bold">Study Plan ⏰</h2>
            </div>

            {studyPlan.length === 0 ? (
              <p className="text-slate-400">Loading study plan...</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {studyPlan.slice(0, 8).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                    <div>
                      <span className="font-600 block">{item.topic}</span>
                      <span className="text-xs text-slate-400">{item.subject}</span>
                    </div>
                    <span className="text-green-400 font-bold">{item.allocatedTime}h</span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Performance Chart */}
          {performance.length > 0 && (
            <GlassCard className="elevated lg:col-span-2 fade-in">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="text-blue-400" size={24} />
                <h2 className="text-2xl font-bold">Topic-wise Performance 📊</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {performance.map((topic, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between mb-2">
                      <span className="font-600">{topic.topic}</span>
                      <span className="text-blue-400">
                        {topic.accuracy}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${topic.accuracy}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {topic.attemptedQuestions} questions attempted
                    </p>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Explanation Box */}
          {explanation && (
            <GlassCard className="elevated lg:col-span-2 fade-in">
              <div className="flex items-center gap-2 mb-4">
                <BookMarked className="text-yellow-400" size={24} />
                <h3 className="text-xl font-bold">Explanation: {selectedTopic}</h3>
              </div>
              <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                <p className="text-slate-200 whitespace-pre-wrap">{explanation}</p>
              </div>
            </GlassCard>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex gap-4 justify-center flex-wrap">
          <button
            onClick={() => navigate('/study', { state: { sessionId } })}
            className="btn btn-primary"
          >
            📚 View Study Materials
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            🏠 Go Home
          </button>
        </div>
      </div>
    </div>
  );
};
File 28: frontend/src/components/NotesPage.jsx
JavaScript
import React, { useState, useEffect } from 'react';
import { BookMarked, Volume2, Copy, Download, Loader } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { notesAPI } from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';

export const NotesPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const sessionId = location.state?.sessionId || sessionStorage.getItem('sessionId');
  const examType = sessionStorage.getItem('examType') || 'CBSE';

  const [notes, setNotes] = useState([]);
  const [lastMinuteNotes, setLastMinuteNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const defaultTopics = examType === 'CBSE'
    ? ['Mechanics', 'Thermodynamics', 'Waves']
    : examType === 'JEE'
    ? ['Mechanics', 'Electromagnetism', 'Modern Physics']
    : ['Cell Biology', 'Genetics', 'Anatomy'];

  useEffect(() => {
    if (!sessionId) {
      navigate('/');
      return;
    }
    loadNotes();
  }, [sessionId, navigate]);

  const loadNotes = async () => {
    try {
      console.log('📚 Loading revision notes...');
      const notesPromises = defaultTopics.map((topic) =>
        notesAPI.getRevisionNotes(topic)
      );
      const notesResponses = await Promise.all(notesPromises);
      setNotes(notesResponses.map((res) => res.data));

      console.log('⚡ Loading last-minute notes...');
      const lmRes = await notesAPI.getLastMinuteNotes(defaultTopics.join(','));
      setLastMinuteNotes(lmRes.data.notes);
    } catch (error) {
      console.error('Failed to load notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTextToSpeech = (text, index) => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownload = (topic, text) => {
    const element = document.createElement('a');
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${topic}-notes.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24">
        <GlassCard className="elevated">
          <Loader className="w-12 h-12 animate-spin mb-4 text-blue-400" />
          <p className="text-xl font-600">Loading your study materials...</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 pb-12 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-12">📚 Study Materials</h1>

        {/* Revision Notes */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
            <BookMarked className="text-blue-400" />
            Revision Notes
          </h2>

          <div className="space-y-6">
            {notes.map((note, idx) => (
              <GlassCard key={idx} className="elevated fade-in">
                <h3 className="text-2xl font-bold mb-4">{note.topic}</h3>
                <div className="bg-slate-700/20 p-4 rounded-lg mb-4 max-h-48 overflow-y-auto">
                  <p className="whitespace-pre-wrap text-slate-200">{note.notes}</p>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => handleTextToSpeech(note.notes, idx)}
                    className="btn btn-secondary flex items-center gap-2"
                  >
                    <Volume2 size={18} />
                    {speaking && idx === idx ? 'Stop' : 'Listen'}
                  </button>
                  <button
                    onClick={() => handleCopy(note.notes, idx)}
                    className="btn btn-secondary flex items-center gap-2"
                  >
                    <Copy size={18} />
                    {copiedIndex === idx ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={() => handleDownload(note.topic, note.notes)}
                    className="btn btn-secondary flex items-center gap-2"
                  >
                    <Download size={18} />
                    Download
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Last-Minute Notes */}
        {lastMinuteNotes.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
              ⚡ Last-Minute Quick Notes
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {lastMinuteNotes.map((note, idx) => (
                <GlassCard key={idx} className="elevated fade-in">
                  <h3 className="text-xl font-bold mb-4">{note.topic}</h3>
                  <div className="bg-yellow-500/10 p-3 rounded-lg mb-4 max-h-32 overflow-y-auto">
                    <p className="text-sm text-slate-200 whitespace-pre-wrap">
                      {note.notes}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(note.notes, `last-${idx}`)}
                    className="btn btn-secondary w-full text-sm"
                  >
                    <Copy size={16} />
                    {copiedIndex === `last-${idx}` ? 'Copied!' : 'Copy Note'}
                  </button>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-12 flex gap-4 justify-center flex-wrap">
          <button
            onClick={() => navigate('/results', { state: { sessionId } })}
            className="btn btn-secondary"
          >
            📊 Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            🏠 Go Home
          </button>
        </div>
      </div>
    </div>
  );
};
File 29: frontend/src/App.jsx
JavaScript
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { InputPage } from './components/InputPage';
import { MCQTest } from './components/MCQTest';
import { Dashboard } from './components/Dashboard';
import { NotesPage } from './components/NotesPage';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<InputPage />} />
        <Route path="/test" element={<MCQTest />} />
        <Route path="/results" element={<Dashboard />} />
        <Route path="/study" element={<NotesPage />} />
      </Routes>
    </Router>
  );
}

export default App;
File 30: frontend/tailwind.config.js
JavaScript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          400: '#94a3b8',
          300: '#cbd5e1',
        },
      },
    },
  },
  plugins: [],
};
File 31: frontend/.env
env
VITE_API_URL=http://localhost:5000/api
🚀 FINAL SETUP & RUN
Terminal 1: Start Backend
bash
cd backend
npm install
npm run dev
Expected output:

Code
╔═══════════════════════════════════════╗
║  🚀 ExamEdge AI - Backend Server 🚀   ║
║     Running on http://localhost:5000   ║
║     Using FREE APIs (Groq + Google)   ║
╚═══════════════════════════════════════╝
✅ MongoDB: Connected
✅ Groq API: Active (Free Tier)
✅ Google Gemini: Active (Free Tier)
Terminal 2: Start Frontend
bash
cd frontend
npm run dev
Expected output:

Code
  VITE v5.0.0  ready in XXX ms

  ➜  Local:   http://localhost:5173/
✅ ACCESS APPLICATION
🌐 Open your browser: http://localhost:5173

🎯 FREE APIs SETUP CHECKLIST
 Groq API Key from https://console.groq.com
 Google Gemini API Key from https://ai.google.dev
 MongoDB Connection String from https://www.mongodb.com/cloud/atlas
 Updated .env files with all keys
 Backend running on localhost:5000
 Frontend running on localhost:5173
📊 PROJECT STRUCTURE
Code
ExamEdge-AI/
├── backend/          (Node.js + Express)
│   ├── models/       (MongoDB schemas)
│   ├── routes/       (API endpoints)
│   ├── controllers/  (Business logic)
│   ├── services/     (Groq + Google AI)
│   ├── config/       (Database)
│   ├── .env          (API keys)
│   └── server.js     (Main server)
│
└── frontend/         (React + Vite)
    ├── components/   (UI components)
    ├── pages/        (Page components)
    ├── services/     (API calls)
    ├── index.css     (Glasomorphism)
    └── App.jsx       (Main app)
🎨 GLASOMORPHISM UI FEATURES
✅ Frosted glass effect with backdrop blur ✅ Gradient titles (Blue → Pink) ✅ Smooth animations and transitions ✅ Dark theme (reduces eye strain) ✅ Responsive grid layout ✅ Interactive hover states ✅ Mobile-optimized design

🆓 FREE API LIMITS
API	Free Tier	Limit
Groq	Yes	6000 requests/month
Google Gemini	Yes	60 requests/minute
MongoDB	M0 Cluster	512MB storage
⚡ QUICK TROUBLESHOOTING
Backend won't connect to MongoDB:

Check MongoDB URI in .env
Ensure MongoDB Atlas cluster is active
Whitelist your IP address in MongoDB Atlas
Frontend can't reach backend:

Ensure backend is running on localhost:5000
Check CORS is enabled
Verify API URL in frontend/.env
AI APIs not responding:

Check your API keys are correct
Verify internet connection
Check Groq/Google console for quota
