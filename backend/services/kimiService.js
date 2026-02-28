const axios = require('axios');
require('dotenv').config();

const kimiApiKey = process.env.KIMI_API_KEY;

const generateQuestionsFromKimi = async (topic, difficulty, count) => {
  console.log(`Generating a total of ${count} questions for topic '${topic}' with difficulty '${difficulty}' using Kimi AI in batches.`);

  const BATCH_SIZE = 5; // Generate 5 questions per API call
  const numBatches = Math.ceil(count / BATCH_SIZE);
  const promises = [];

  for (let i = 0; i < numBatches; i++) {
    const questionsInBatch = (i === numBatches - 1 && count % BATCH_SIZE !== 0) ? count % BATCH_SIZE : BATCH_SIZE;
    if (questionsInBatch === 0) continue;

    const promise = generateSingleBatch(topic, difficulty, questionsInBatch, kimiApiKey);
    promises.push(promise);
  }

  try {
    const results = await Promise.all(promises);
    const allQuestions = results.flat(); // Flatten the array of arrays
    console.log(`Successfully generated a total of ${allQuestions.length} questions.`);
    return allQuestions;
  } catch (error) {
    console.error("Failed to generate all question batches:", error);
    throw new Error('Failed to generate all questions from AI service.');
  }
};

const generateSingleBatch = async (topic, difficulty, countInBatch, apiKey) => {
  const difficultyMap = {
    '初级': 1,
    '中级': 2,
    '高级': 3,
  };

  const prompt = `你是一个专业的出题机器人。请严格按照要求，为关于“${topic}”主题的“${difficulty}”水平学习者，生成 ${countInBatch} 道高质量的单项选择题。
你的回答必须是一个遵循RFC8259规范的、可以直接通过JSON.parse()解析的JSON数组，数组中必须正好包含 ${countInBatch} 个题目对象。
每个对象都代表一道题目，且必须包含以下字段:
- "type": "choice"
- "question": 题目内容
- "options": 包含四个字符串选项的数组
- "answer": 正确答案，必须是 options 数组中的一项
- "explanation": 对答案的详细解释
- "difficulty": 数字，固定为 ${difficultyMap[difficulty]}
- "knowledge_point": 题目涉及的核心知识点

请直接输出JSON数组，不要包含任何markdown标记、注释或其他额外文本。`;

  const MAX_RETRIES = 3;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    console.log(`Generating batch of ${countInBatch} questions (Attempt ${attempt}/${MAX_RETRIES})...`);
    try {
      const response = await axios.post('https://api.moonshot.cn/v1/chat/completions', {
        model: 'kimi-k2-0711-preview',
        messages: [
          { role: 'system', content: 'You are an assistant that strictly generates JSON arrays for educational purposes.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.6,
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      let content = response.data.choices[0].message.content.trim();
      content = content.replace(/^```json/, '').replace(/```$/, '');

      const parsedQuestions = JSON.parse(content);

      if (Array.isArray(parsedQuestions) && parsedQuestions.length === countInBatch) {
        console.log(`Successfully generated batch of ${parsedQuestions.length} questions.`);
        return parsedQuestions;
      }
      console.warn(`Attempt ${attempt} failed: AI returned ${Array.isArray(parsedQuestions) ? parsedQuestions.length : 'non-array'} instead of ${countInBatch}.`);
    } catch (error) {
      console.error(`Attempt ${attempt} failed with API error:`, error.message);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', JSON.stringify(error.response.data, null, 2));
      }
    }
  }
  throw new Error(`Failed to generate a batch of questions after ${MAX_RETRIES} attempts.`);
};

module.exports = { generateQuestionsFromKimi };
