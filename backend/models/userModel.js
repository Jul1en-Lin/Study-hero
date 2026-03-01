const supabase = require('../services/supabase');

const DEFAULT_STATS = {
  totalQuestions: 0,
  correctAnswers: 0,
  totalStudyTime: 0,
  streakDays: 0
};

function isUUID(value) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(String(value || ''));
}

async function findUserById(id) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  return { data, error };
}

async function findUserByOpenId(openid) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('openid', openid)
    .maybeSingle();

  return { data, error };
}

async function createUser(user) {
  const payload = {
    openid: user.openid,
    nickname: user.nickname || '\u5fae\u4fe1\u7528\u6237',
    avatar_url: user.avatar_url || '',
    stats: user.stats || DEFAULT_STATS
  };

  const { data, error } = await supabase
    .from('users')
    .insert([payload])
    .select()
    .single();

  return { data, error };
}

async function updateUserById(id, patch) {
  const { data, error } = await supabase
    .from('users')
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  return { data, error };
}

async function findOrCreateUser(userId, options = {}) {
  if (!userId) {
    return { data: null, error: new Error('userId is required') };
  }

  if (isUUID(userId)) {
    const { data: uuidUser, error: uuidError } = await findUserById(userId);
    if (uuidError) return { data: null, error: uuidError };
    if (uuidUser) return { data: uuidUser, error: null };
  }

  const { data: existingUser, error: existingError } = await findUserByOpenId(userId);
  if (existingError) return { data: null, error: existingError };
  if (existingUser) return { data: existingUser, error: null };

  return createUser({
    openid: userId,
    nickname: options.nickname || '\u5fae\u4fe1\u7528\u6237',
    avatar_url: options.avatarUrl || '',
    stats: DEFAULT_STATS
  });
}

module.exports = {
  DEFAULT_STATS,
  findUserById,
  findUserByOpenId,
  createUser,
  updateUserById,
  findOrCreateUser
};

