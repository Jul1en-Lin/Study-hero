const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');

router.post('/generate', auth, questionController.generateQuestions);

module.exports = router;
