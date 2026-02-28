const supabase = require('../services/supabase');

const saveQuestions = async (questions) => {
  const { data, error } = await supabase
    .from('questions')
    .insert(questions)
    .select();
  return { data, error };
};

module.exports = { saveQuestions };
