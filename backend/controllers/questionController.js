const kimiService = require('../services/kimiService');
const questionModel = require('../models/questionModel');
const topicModel = require('../models/topicModel');

const generateQuestions = async (req, res) => {
  const { topic, difficulty, count } = req.body;
  console.log(`收到题目生成请求: 主题="${topic}", 难度="${difficulty}", 数量=${count}`);

  if (!topic || !difficulty || !count) {
    console.error('缺少必要参数:', { topic, difficulty, count });
    return res.status(400).json({ success: false, message: 'Topic, difficulty, and count are required.' });
  }

  try {
    console.log('开始查找或创建主题...');
    // 1. 查找或创建主题
    const { data: topicData, error: topicError } = await topicModel.findOrCreateTopic(topic, difficulty);
    if (topicError || !topicData) {
      console.error('主题处理失败:', topicError);
      throw new Error('无法获取或创建主题: ' + (topicError?.message || '未知错误'));
    }
    const topicId = topicData.id;
    console.log(`成功获取主题ID: ${topicId}`);

    console.log('开始调用Kimi AI生成题目...');
    // 2. Generate questions from Kimi AI
    const generatedQuestions = await kimiService.generateQuestionsFromKimi(topic, difficulty, count);
    console.log(`成功生成 ${generatedQuestions.length} 道题目`);

    // 3. 将生成的题目与主题关联
    const questionsToSave = generatedQuestions.map(q => ({
      ...q,
      topic_id: topicId, // 使用真实的主题ID
    }));

    console.log('开始保存题目到数据库...');
    // 4. Save questions to the database
    const { data, error } = await questionModel.saveQuestions(questionsToSave);

    if (error) {
      console.error('保存题目失败:', error);
      throw error;
    }

    console.log(`成功保存 ${data.length} 道题目到数据库`);

    // 5. 返回题目数据给前端（包含topicId）
    const questionsWithTopicId = data.map(q => ({
      ...q,
      topicId: topicId // 确保前端能获取到topicId
    }));

    console.log('题目生成完成，准备返回数据给前端');
    res.status(201).json({ success: true, data: questionsWithTopicId });
  } catch (error) {
    console.error('题目生成过程出错:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

module.exports = { generateQuestions };
