const axios = require('axios');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
require('dotenv').config();

async function getOpenIdFromWeChat(code) {
  const { WECHAT_APPID, WECHAT_APPSECRET } = process.env;
  if (!WECHAT_APPID || !WECHAT_APPSECRET) {
    throw new Error('WeChat AppID/AppSecret is not configured');
  }

  const url = 'https://api.weixin.qq.com/sns/jscode2session';
  const response = await axios.get(url, {
    params: {
      appid: WECHAT_APPID,
      secret: WECHAT_APPSECRET,
      js_code: code,
      grant_type: 'authorization_code'
    },
    timeout: 10000
  });

  const { openid, errcode, errmsg } = response.data || {};
  if (errcode && errcode !== 0) {
    throw new Error(`WeChat login failed: ${errmsg || errcode}`);
  }
  if (!openid) {
    throw new Error('Missing openid in WeChat response');
  }

  return openid;
}

function toSafeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    openid: user.openid,
    nickname: user.nickname || '\u5fae\u4fe1\u7528\u6237',
    avatar_url: user.avatar_url || '',
    level: user.level || 1,
    points: user.points || 0,
    stats: user.stats || {}
  };
}

async function login(req, res) {
  const { code, nickname, avatarUrl } = req.body || {};
  if (!code) {
    return res.status(400).json({ success: false, message: 'WeChat login code is required' });
  }

  try {
    const openid = await getOpenIdFromWeChat(code);
    const { data: existingUser, error: findError } = await userModel.findUserByOpenId(openid);
    if (findError) throw findError;

    let user = existingUser;
    if (!user) {
      const { data: createdUser, error: createError } = await userModel.createUser({
        openid,
        nickname: nickname || '\u5fae\u4fe1\u7528\u6237',
        avatar_url: avatarUrl || '',
        stats: userModel.DEFAULT_STATS
      });
      if (createError) throw createError;
      user = createdUser;
    } else {
      const patch = {};
      if (nickname && nickname !== user.nickname) patch.nickname = nickname;
      if (avatarUrl && avatarUrl !== user.avatar_url) patch.avatar_url = avatarUrl;
      if (Object.keys(patch).length > 0) {
        const { data: updatedUser, error: updateError } = await userModel.updateUserById(user.id, patch);
        if (updateError) throw updateError;
        user = updatedUser;
      }
    }

    const token = jwt.sign(
      { id: user.id, openid: user.openid },
      process.env.JWT_SECRET || 'your_default_secret',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      success: true,
      data: {
        token,
        user: toSafeUser(user)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Login failed', error: error.message });
  }
}

async function getUserProfile(req, res) {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  try {
    const { data: user, error } = await userModel.findUserById(userId);
    if (error) throw error;
    if (!user) {
      if (req.user?.debugBypass) {
        return res.status(200).json({
          success: true,
          data: {
            user: {
              id: userId,
              openid: req.user?.openid || 'debug-openid',
              nickname: 'Debug User',
              avatar_url: '',
              level: 1,
              points: 0,
              stats: {}
            }
          }
        });
      }
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        user: toSafeUser(user)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get user profile', error: error.message });
  }
}

module.exports = { login, getUserProfile };

