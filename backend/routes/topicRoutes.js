const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');

router.get('/', topicController.getTopics);
router.get('/search', topicController.searchTopics);

module.exports = router;
