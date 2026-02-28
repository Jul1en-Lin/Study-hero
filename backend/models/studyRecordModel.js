const supabase = require('../services/supabase');

const submitStudyRecord = async (record) => {
  const { data, error } = await supabase
    .from('study_records')
    .insert([record])
    .select();
  return { data, error };
};

const getStudyRecords = async (userId, { page = 1, size = 10, topicId }) => {
  let query = supabase
    .from('study_records')
    .select('*', { count: 'exact' })
    .eq('user_id', userId);

  if (topicId) {
    query = query.eq('topic_id', topicId);
  }

  const from = (page - 1) * size;
  const to = from + size - 1;
  query = query.range(from, to).order('start_time', { ascending: false });

  const { data, error, count } = await query;
  return { data, error, count };
};

module.exports = { submitStudyRecord, getStudyRecords };
