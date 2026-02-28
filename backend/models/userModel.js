const supabase = require('../services/supabase');

const findUserByOpenId = async (openid) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('openid', openid)
    .single();
  return { data, error };
};

const createUser = async (userData) => {
  const { data, error } = await supabase
    .from('users')
    .insert([userData])
    .select();
  return { data, error };
};

module.exports = { findUserByOpenId, createUser };
