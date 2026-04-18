const express = require('express');
const router = express.Router();
const syllabusController = require('../controllers/syllabusController');

router.post('/upload', syllabusController.uploadSyllabus);
router.get('/:sessionId', syllabusController.getSyllabus);

module.exports = router;