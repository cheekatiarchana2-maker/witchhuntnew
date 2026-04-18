const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');

router.post('/generate', planController.generatePlan);
router.get('/:sessionId', planController.getPlan);

module.exports = router;