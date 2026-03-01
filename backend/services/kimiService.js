const axios = require('axios');
require('dotenv').config();

const kimiApiKey = process.env.KIMI_API_KEY;
const BATCH_SIZE = 5;
const MAX_RETRIES = 3;

const DIFFICULTY_MAP = {
  '\u521d\u7ea7': 1,
  '\u4e2d\u7ea7': 2,
  '\u9ad8\u7ea7': 3,
  beginner: 1,
  intermediate: 2,
  advanced: 3
};

function getDifficultyLevel(difficulty) {
  if (!difficulty) return 1;
  const raw = String(difficulty).trim();
  if (Object.prototype.hasOwnProperty.call(DIFFICULTY_MAP, raw)) {
    return DIFFICULTY_MAP[raw];
  }

  const key = raw.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(DIFFICULTY_MAP, key)) {
    return DIFFICULTY_MAP[key];
  }

  return 1;
}

function buildPrompt(topic, difficulty, countInBatch, difficultyLevel) {
  return [
    `Generate exactly ${countInBatch} multiple-choice questions.`,
    `Topic: ${topic}`,
    `Difficulty label: ${difficulty}`,
    `Difficulty value must be fixed to number ${difficultyLevel}.`,
    'Return ONLY a valid JSON array, no markdown, no extra text.',
    'Each array item must contain these fields:',
    '- type: "choice"',
    '- question: string',
    '- options: string[4]',
    '- answer: one of options',
    '- explanation: string',
    '- difficulty: number',
    '- knowledge_point: string'
  ].join('\n');
}

function parseQuestionArray(content) {
  const raw = String(content || '').trim();
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  try {
    return JSON.parse(cleaned);
  } catch (firstError) {
    const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
    if (!arrayMatch) {
      throw firstError;
    }
    return JSON.parse(arrayMatch[0]);
  }
}

function normalizeQuestions(parsed, topic, difficultyLevel, expectedCount) {
  if (!Array.isArray(parsed)) return [];

  return parsed.slice(0, expectedCount).map((item, index) => {
    const optionsRaw = Array.isArray(item.options) ? item.options : [];
    const options = optionsRaw
      .map((v) => String(v || '').trim())
      .filter(Boolean)
      .slice(0, 4);

    while (options.length < 4) {
      options.push(`Option ${options.length + 1}`);
    }

    const answerCandidate = String(item.answer || '').trim();
    const answer = options.includes(answerCandidate) ? answerCandidate : options[0];

    return {
      type: 'choice',
      question: String(item.question || `${topic} question ${index + 1}`).trim(),
      options,
      answer,
      explanation: String(item.explanation || '').trim(),
      difficulty: difficultyLevel,
      knowledge_point: String(item.knowledge_point || topic).trim()
    };
  });
}

async function generateSingleBatch(topic, difficulty, countInBatch) {
  if (!kimiApiKey) {
    throw new Error('KIMI_API_KEY is missing');
  }

  const difficultyLevel = getDifficultyLevel(difficulty);
  const prompt = buildPrompt(topic, difficulty, countInBatch, difficultyLevel);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(
        'https://api.moonshot.cn/v1/chat/completions',
        {
          model: 'moonshot-v1-8k',
          messages: [
            {
              role: 'system',
              content: 'You are an assistant that returns strict JSON arrays only.'
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7
        },
        {
          headers: {
            Authorization: `Bearer ${kimiApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      const content = response?.data?.choices?.[0]?.message?.content;
      const parsed = parseQuestionArray(content);
      const normalized = normalizeQuestions(parsed, topic, difficultyLevel, countInBatch);

      if (normalized.length === countInBatch) {
        return normalized;
      }
    } catch (error) {
      if (attempt === MAX_RETRIES) {
        throw error;
      }
    }
  }

  throw new Error(`Failed to generate a batch of ${countInBatch} questions.`);
}

async function generateQuestionsFromKimi(topic, difficulty, count) {
  const total = Number(count);
  if (!Number.isFinite(total) || total <= 0) {
    throw new Error('Invalid count');
  }

  const allQuestions = [];
  const batchCount = Math.ceil(total / BATCH_SIZE);

  for (let i = 0; i < batchCount; i++) {
    const remaining = total - allQuestions.length;
    const currentBatch = Math.min(BATCH_SIZE, remaining);
    const batchQuestions = await generateSingleBatch(topic, difficulty, currentBatch);
    allQuestions.push(...batchQuestions);
  }

  return allQuestions;
}

module.exports = { generateQuestionsFromKimi };
