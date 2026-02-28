const studyRecordModel = require('../models/studyRecordModel');

const submitStudyResult = async (req, res) => {
  const { topicId, answers, startTime, endTime, userId } = req.body;

  // Temporary fix for development: Use null for foreign keys if placeholder test data is provided.
  const finalUserId = userId === 'testUser' ? null : userId;
  const finalTopicId = topicId === 'testTopic' ? null : topicId;

  if (!topicId || !answers || !startTime || !endTime) {
    return res.status(400).json({ success: false, message: 'Missing required fields for submission.' });
  }

  // In a real app, you would calculate the score and other metrics here.
  const correctCount = answers.filter(a => a.isCorrect).length;
  const totalQuestions = answers.length;
  const score = Math.round((correctCount / totalQuestions) * 100);

  const record = {
    user_id: finalUserId,
    topic_id: finalTopicId,
    questions: answers,
    start_time: startTime,
    end_time: endTime,
    total_questions: totalQuestions,
    correct_count: correctCount,
    score: score,
    status: 'completed',
  };

  try {
    const { data, error } = await studyRecordModel.submitStudyRecord(record);
    if (error) throw error;

    // You might also check for new achievements here
    res.status(201).json({ 
      success: true, 
      data: { 
        score, 
        correctCount, 
        achievements: [], // Mock response
        newLevel: false // Mock response
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

const getStudyHistory = async (req, res) => {
  const userId = req.user.id;
  const { page, size, topicId } = req.query;

  try {
    const { data, error, count } = await studyRecordModel.getStudyRecords(userId, { page, size, topicId });
    if (error) throw error;
    res.status(200).json({ success: true, data: { list: data, total: count } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

module.exports = { submitStudyResult, getStudyHistory };
