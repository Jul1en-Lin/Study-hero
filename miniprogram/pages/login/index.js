const app = getApp();

const TEXT = {
  loginFailed: '\u767b\u5f55\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5',
  authRequired: '\u9700\u8981\u6388\u6743\u540e\u624d\u80fd\u7ee7\u7eed',
  wxLoginFailed: '\u5fae\u4fe1\u767b\u5f55\u5931\u8d25',
  loginSuccess: '\u767b\u5f55\u6210\u529f',
  serverUnavailable: '\u65e0\u6cd5\u8fde\u63a5\u670d\u52a1\u5668',
  backendLoginFailed: '\u767b\u5f55\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5',
  profileDesc: '\u7528\u4e8e\u521b\u5efa\u5b66\u4e60\u6863\u6848\u5e76\u540c\u6b65\u4e2a\u4eba\u6570\u636e'
};

Page({
  data: {
    loading: false
  },

  onShow() {
    if (app.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  },

  onLoginTap() {
    if (this.data.loading) return;
    this.setData({ loading: true });

    wx.login({
      success: (loginRes) => {
        const code = loginRes?.code;
        if (!code) {
          wx.showToast({ title: TEXT.loginFailed, icon: 'none' });
          this.setData({ loading: false });
          return;
        }

        wx.getUserProfile({
          desc: TEXT.profileDesc,
          success: (profileRes) => {
            this.loginToBackend(code, profileRes.userInfo || {});
          },
          fail: () => {
            wx.showToast({ title: TEXT.authRequired, icon: 'none' });
            this.setData({ loading: false });
          }
        });
      },
      fail: () => {
        wx.showToast({ title: TEXT.wxLoginFailed, icon: 'none' });
        this.setData({ loading: false });
      }
    });
  },

  loginToBackend(code, profile) {
    wx.request({
      url: `${app.globalData.apiBase}/users/login`,
      method: 'POST',
      timeout: 12000,
      data: {
        code,
        nickname: profile.nickName || '',
        avatarUrl: profile.avatarUrl || ''
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data?.success && res.data?.data?.token && res.data?.data?.user) {
          app.setAuthSession(res.data.data);
          wx.showToast({ title: TEXT.loginSuccess, icon: 'success' });
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/index/index' });
          }, 300);
          return;
        }

        const msg = res.data?.message || TEXT.backendLoginFailed;
        wx.showToast({ title: msg, icon: 'none' });
      },
      fail: () => {
        wx.showToast({ title: TEXT.serverUnavailable, icon: 'none' });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
  }
});
