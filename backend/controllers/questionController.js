const kimiService = require('../services/kimiService');
const questionModel = require('../models/questionModel');

const generateQuestions = async (req, res) => {
  const { topic, difficulty, count } = req.body;

  if (!topic || !difficulty || !count) {
    return res.status(400).json({ success: false, message: 'Topic, difficulty, and count are required.' });
  }

  try {
    // 1. Generate questions from Kimi AI
    const generatedQuestions = await kimiService.generateQuestionsFromKimi(topic, difficulty, count);

    // In a real application, you would add more robust validation and mapping here
    const questionsToSave = generatedQuestions.map(q => ({
      ...q,
      // topicId would need to be resolved here, either by finding an existing one or creating a new one.
      // For now, we'll leave it null.
      topic_id: null, 
    }));

    // 2. Save questions to the database
    const { data, error } = await questionModel.saveQuestions(questionsToSave);

    if (error) throw error;

    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

module.exports = { generateQuestions };
