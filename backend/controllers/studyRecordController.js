const studyRecordModel = require('../models/studyRecordModel');
const userModel = require('../models/userModel');

const submitStudyResult = async (req, res) => {
  const { topicId, answers, startTime, endTime, userId } = req.body;
  console.log(`收到提交请求: 用户ID=${userId}, 主题ID=${topicId}, 答案数量=${answers?.length}`);

  // 验证必填字段
  if (!topicId || !answers || !startTime || !endTime || !userId) {
    console.error('缺少必要参数:', { topicId, answers: !!answers, startTime, endTime, userId });
    return res.status(400).json({ success: false, message: '缺少必填字段：topicId、answers、startTime、endTime、userId' });
  }

  // 验证数据格式
  if (!Array.isArray(answers) || answers.length === 0) {
      console.error('答案数据格式错误:', answers);
      return res.status(400).json({ success: false, message: '答案数据格式错误' });
    }

    try {
      // 统一处理用户，确保在users表中存在记录
      console.log('开始处理用户ID:', userId);
      const { data: user, error: userError } = await userModel.findOrCreateUser(userId);
      if (userError || !user) {
        console.error('查找或创建用户失败:', userError);
        throw new Error('无法处理用户记录: ' + (userError?.message || '未知错误'));
      }
      const finalUserId = user.id;
      console.log('成功获取最终用户ID:', finalUserId);

      // In a real app, you would calculate the score and other metrics here.
      const correctCount = answers.filter(a => a.isCorrect).length;
      const totalQuestions = answers.length;
      const score = Math.round((correctCount / totalQuestions) * 100);

      const record = {
        user_id: finalUserId,  // 使用最终的用户ID
        topic_id: topicId,  // 使用真实的主题ID
        questions: answers,
        start_time: startTime,
        end_time: endTime,
        total_questions: totalQuestions,
        correct_count: correctCount,
        score: score,
        status: 'completed',
      };

      const { data, error } = await studyRecordModel.submitStudyRecord(record);
      if (error) throw error;

      // 检查成就和等级提升逻辑（待实现）
      const achievements = []; // TODO: 实现成就系统
      let newLevel = false; // TODO: 实现等级系统
      
      // 这里可以添加成就检查逻辑
      // if (correctCount >= 10) achievements.push('答题达人');
      // if (score >= 90) achievements.push('完美答题');
      // 等等...

      res.status(201).json({ 
        success: true, 
        data: { 
          score, 
          correctCount, 
          achievements, // 成就列表
          newLevel // 是否升级
        } 
      });
    } catch (error) {
      console.error('提交学习记录时出错:', error);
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
