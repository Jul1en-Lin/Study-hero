const supabase = require('../services/supabase');

const getTopics = async ({ page = 1, size = 10, category, difficulty }) => {
  let query = supabase.from('topics').select('*', { count: 'exact' });

  if (category) {
    query = query.eq('category', category);
  }

  if (difficulty) {
    query = query.eq('difficulty', difficulty);
  }

  const from = (page - 1) * size;
  const to = from + size - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  return { data, error, count };
};

const searchTopics = async (keyword) => {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .ilike('name', `%${keyword}%`);
  return { data, error };
};

const findOrCreateTopic = async (topicName, difficulty) => {
  try {
    // 1. 先尝试查找现有主题
    const { data: existingTopic, error: searchError } = await supabase
      .from('topics')
      .select('*')
      .eq('name', topicName)
      .maybeSingle(); // 使用 maybeSingle 避免找不到时报错

    if (existingTopic && !searchError) {
      console.log('找到现有主题:', existingTopic);
      return { data: existingTopic, error: null };
    }

    // 2. 如果没找到，创建新主题
    console.log('创建新主题:', topicName);
    const { data: newTopic, error: createError } = await supabase
      .from('topics')
      .insert([{
        name: topicName,
        difficulty: difficulty || 1, // 默认难度为初级
        description: `关于${topicName}的学习主题`,
        category: 'AI生成',
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (createError) {
      console.error('创建主题失败:', createError);
      return { data: null, error: createError };
    }

    console.log('成功创建新主题:', newTopic);
    return { data: newTopic, error: null };
  } catch (error) {
    console.error('查找或创建主题时出错:', error);
    return { data: null, error: error };
  }
};

module.exports = { getTopics, searchTopics, findOrCreateTopic };
