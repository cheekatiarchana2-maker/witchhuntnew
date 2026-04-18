const express = require('express');
const router = express.Router();
const mcqController = require('../controllers/mcqController');

router.post('/generate', mcqController.generateMCQs);
router.post('/submit-answers', mcqController.submitAnswers);
router.get('/progress/:sessionId', mcqController.getProgress);

module.exports = router;