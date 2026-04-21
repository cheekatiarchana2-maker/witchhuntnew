const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');

router.get('/revision', notesController.getRevisionNotes);
router.get('/last-minute', notesController.getLastMinuteNotes);
router.get('/explanation', notesController.getExplanation);
router.post('/summary', notesController.getNotesSummary);
router.get('/audio', notesController.getAudio);

module.exports = router;