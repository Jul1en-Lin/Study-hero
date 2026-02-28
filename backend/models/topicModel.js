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

module.exports = { getTopics, searchTopics };
