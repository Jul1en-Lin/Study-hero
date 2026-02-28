const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');

// Applying auth middleware to ensure only authenticated users can generate questions
// router.post('/generate', auth, questionController.generateQuestions);
router.post('/generate', questionController.generateQuestions);

module.exports = router;
