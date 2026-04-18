const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');

router.get('/weak-areas/:sessionId', analysisController.getWeakAreas);
router.get('/topic-performance/:sessionId', analysisController.getTopicPerformance);

module.exports = router;