const userModel = require('../models/userModel');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// A mock function to simulate getting openid from WeChat
const axios = require('axios');

const getOpenIdFromWeChat = async (code) => {
  const { WECHAT_APPID, WECHAT_APPSECRET } = process.env;
  if (!WECHAT_APPID || !WECHAT_APPSECRET) {
    throw new Error('WeChat AppID or AppSecret is not configured in .env file.');
  }

  const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${WECHAT_APPID}&secret=${WECHAT_APPSECRET}&js_code=${code}&grant_type=authorization_code`;

  const response = await axios.get(url);
  const { openid, session_key, errcode, errmsg } = response.data;

  if (errcode && errcode !== 0) {
    throw new Error(`Failed to get openid from WeChat: ${errmsg}`);
  }

  if (!openid) {
    throw new Error('Failed to get openid from WeChat response.');
  }

  return openid;
};

const login = async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, message: 'WeChat login code is required.' });
  }

  try {
    const openid = await getOpenIdFromWeChat(code);

    let { data: user, error: findError } = await userModel.findUserByOpenId(openid);

    if (findError && findError.code !== 'PGRST116') { // PGRST116: no rows found
      throw findError;
    }

    if (!user) {
      const newUser = {
        openid,
        nickname: 'New User', // Default nickname
        avatar_url: 'default_avatar.png', // Default avatar
        stats: {
          totalQuestions: 0,
          correctAnswers: 0,
          totalStudyTime: 0,
          streakDays: 0,
        }
      };
      const { data: createdUser, error: createError } = await userModel.createUser(newUser);
      if (createError) throw createError;
      user = createdUser[0];
    }

    const token = jwt.sign({ id: user.id, openid: user.openid }, process.env.JWT_SECRET || 'your_default_secret', { expiresIn: '7d' });

    res.status(200).json({ success: true, data: { user, token } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

const getUserProfile = async (req, res) => {
  // In a real app, you would get the user ID from the decoded JWT token
  // For now, we will assume the user is authenticated
  const userId = req.user.id; // This will be populated by the auth middleware

  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, data: { user, stats: user.stats } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
  }
};

module.exports = { login, getUserProfile };
