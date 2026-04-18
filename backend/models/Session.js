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