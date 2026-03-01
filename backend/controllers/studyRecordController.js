const studyRecordModel = require('../models/studyRecordModel');
const userModel = require('../models/userModel');

const submitStudyResult = async (req, res) => {
  const { topicId, answers, startTime, endTime } = req.body || {};
  const userId = req.user?.id || req.body?.userId;

  if (!topicId || !answers || !startTime || !endTime || !userId) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: topicId, answers, startTime, endTime, userId'
    });
  }

  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ success: false, message: 'Invalid answers payload' });
  }

  try {
    const { data: user, error: userError } = await userModel.findOrCreateUser(userId);
    if (userError || !user) {
      throw new Error(userError?.message || 'Unable to resolve user');
    }

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const totalQuestions = answers.length;
    const score = Math.round((correctCount / totalQuestions) * 100);

    const record = {
      user_id: user.id,
      topic_id: topicId,
      questions: answers,
      start_time: startTime,
      end_time: endTime,
      total_questions: totalQuestions,
      correct_count: correctCount,
      score,
      status: 'completed'
    };

    const { error } = await studyRecordModel.submitStudyRecord(record);
    if (error) throw error;

    res.status(201).json({
      success: true,
      data: {
        score,
        correctCount,
        achievements: [],
        newLevel: false
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit study record', error: error.message });
  }
};

const getStudyHistory = async (req, res) => {
  const userId = req.user?.id || req.query.userId;
  const { page = 1, size = 10, topicId } = req.query;

  if (!userId) {
    return res.status(400).json({ success: false, message: 'Missing userId' });
  }

  try {
    const { data, error, count } = await studyRecordModel.getStudyRecords(userId, {
      page: Number(page),
      size: Number(size),
      topicId
    });

    if (error) throw error;

    res.status(200).json({
      success: true,
      data: {
        list: data,
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get study records', error: error.message });
  }
};

module.exports = { submitStudyResult, getStudyHistory };
