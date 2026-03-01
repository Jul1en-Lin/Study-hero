const supabase = require('../services/supabase');
const findOrCreateUser = async (userId) => {
  try {
    // 检查是否是UUID格式（36字符，包含4个连字符）
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isUUID = uuidRegex.test(userId);
    
    if (isUUID) {
      // 如果是UUID，直接查找用户
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
        
      if (error) {
        console.error('查找用户失败:', error);
        return { data: null, error };
      }
      
      if (data) {
        console.log('找到现有UUID用户:', data);
        return { data, error: null };
      }
      
      // 如果没找到，说明这个UUID不存在，需要创建
      console.log('UUID用户不存在，需要创建:', userId);
    }
    
    // 如果不是UUID，或者UUID不存在，通过openid查找或创建
    const { data: existingUser, error: searchError } = await supabase
      .from('users')
      .select('*')
      .eq('openid', userId)
      .maybeSingle();
      
    if (existingUser && !searchError) {
      console.log('找到现有用户（通过openid）:', existingUser);
      return { data: existingUser, error: null };
    }
    
    // 创建新用户
    console.log('创建新用户:', userId);
    const { data: createdUser, error: createError } = await supabase
      .from('users')
      .insert([{
        openid: userId,
        nickname: '临时用户',
        avatar_url: 'default_avatar.png',
        stats: {
          totalQuestions: 0,
          correctAnswers: 0,
          totalStudyTime: 0,
          streakDays: 0,
        }
      }])
      .select()
      .single();
      
    if (createError) {
      console.error('创建用户失败:', createError);
      return { data: null, error: createError };
    }
    
    console.log('成功创建用户:', createdUser);
    return { data: createdUser, error: null };
    
  } catch (error) {
    console.error('查找或创建用户时出错:', error);
    return { data: null, error: error };
  }
};

module.exports = { findOrCreateUser };