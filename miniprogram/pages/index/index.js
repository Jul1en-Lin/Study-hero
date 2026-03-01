// pages/index/index.js
const app = getApp();

Page({
  data: {
    userName: '\u5b66\u4e60\u8005'
  },

  onShow() {
    if (!app.requireLogin()) return;
    const nickname = app.globalData?.userInfo?.nickname || '\u5b66\u4e60\u8005';
    this.setData({ userName: nickname });
  },

  startLearning() {
    wx.navigateTo({ url: '/pages/topic-setting/index' });
  },

  goHome() {
    wx.reLaunch({ url: '/pages/index/index' });
  },

  goStudyCenter() {
    wx.reLaunch({ url: '/pages/topic-setting/index' });
  },

  goProfile() {
    wx.reLaunch({ url: '/pages/profile/index' });
  }
});
