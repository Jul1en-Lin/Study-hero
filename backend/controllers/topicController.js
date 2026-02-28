const topicModel = require('../models/topicModel');

const getTopics = async (req, res) => {
  const { page, size, category, difficulty } = req.query;
  try {
    const { data, error, count } = await topicModel.getTopics({ page, size, category, difficulty });
    if (error) throw error;
    res.status(200).json({ success: true, data: { list: data, total: count } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

const searchTopics = async (req, res) => {
  const { keyword } = req.query;
  if (!keyword) {
    return res.status(400).json({ success: false, message: 'Search keyword is required.' });
  }

  try {
    const { data, error } = await topicModel.searchTopics(keyword);
    if (error) throw error;
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

module.exports = { getTopics, searchTopics };
