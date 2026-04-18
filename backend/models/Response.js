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