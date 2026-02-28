const express = require('express');
const router = express.Router();
const studyRecordController = require('../controllers/studyRecordController');
const auth = require('../middleware/auth');

// All study routes should be protected
// router.use(auth);

router.post('/submit', studyRecordController.submitStudyResult);
router.get('/records', studyRecordController.getStudyHistory);

module.exports = router;
