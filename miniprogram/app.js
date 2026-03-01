// TODO(Release): set this to false before production release.
const DISABLE_LOGIN_GUARD_FOR_DEBUG = true;

App({
  onLaunch() {
    wx.loadFontFace({
      family: 'ZCOOL KuaiLe',
      source: 'url("https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolkuaile/ZCOOLKuaiLe-Regular.ttf")',
      success: () => {},
      fail: () => {}
    });

    this.bootstrapAuthSession();
  },

  bootstrapAuthSession() {
    if (DISABLE_LOGIN_GUARD_FOR_DEBUG) {
      // TODO(Release): remove debug session bootstrap when login flow is verified.
      this.globalData.token = '__debug_bypass_token__';
      this.globalData.userInfo = {
        _id: 'debug-user-id',
        openid: 'debug-openid',
        nickname: 'Debug User',
        avatar: '',
        level: 1,
        points: 0,
        stats: {}
      };
      return;
    }

    const token = wx.getStorageSync('authToken');
    const user = wx.getStorageSync('authUser');

    if (token && user && user.id) {
      this.setAuthSession({ token, user }, false);
      return;
    }

    this.clearAuthSession(false);
  },

  toGlobalUser(user) {
    return {
      _id: user.id,
      openid: user.openid,
      nickname: user.nickname || '\u5b66\u4e60\u8005',
      avatar: user.avatar_url || '',
      level: user.level || 1,
      points: user.points || 0,
      stats: user.stats || {},
      raw: user
    };
  },

  setAuthSession(session, persist = true) {
    const token = session?.token;
    const user = session?.user;

    if (!token || !user || !user.id) {
      return;
    }

    this.globalData.token = token;
    this.globalData.userInfo = this.toGlobalUser(user);

    if (persist) {
      wx.setStorageSync('authToken', token);
      wx.setStorageSync('authUser', user);
    }
  },

  clearAuthSession(persist = true) {
    this.globalData.token = '';
    this.globalData.userInfo = null;

    if (persist) {
      wx.removeStorageSync('authToken');
      wx.removeStorageSync('authUser');
    }
  },

  isLoggedIn() {
    return Boolean(this.globalData.token && this.globalData.userInfo?._id);
  },

  requireLogin() {
    if (DISABLE_LOGIN_GUARD_FOR_DEBUG) {
      return true;
    }

    if (this.isLoggedIn()) {
      return true;
    }

    const pages = getCurrentPages();
    const current = pages.length > 0 ? `/${pages[pages.length - 1].route}` : '';
    if (current !== '/pages/login/index') {
      wx.reLaunch({ url: '/pages/login/index' });
    }
    return false;
  },

  getAuthHeader() {
    return this.globalData.token
      ? { Authorization: `Bearer ${this.globalData.token}` }
      : {};
  },

  globalData: {
    userInfo: null,
    token: '',
    apiBase: 'http://127.0.0.1:3000/api',
    apiBaseCandidates: ['http://127.0.0.1:3000/api', 'http://localhost:3000/api']
  }
});
