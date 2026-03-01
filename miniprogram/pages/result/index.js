// pages/result/index.js
const app = getApp()

Page({
  data: {
    result: null,
    totalQuestions: 0,
  },

  onLoad: function (options) {
    if (!app.requireLogin()) {
      return;
    }

    const result = app.globalData.quizResult;
    const questions = app.globalData.currentQuiz;

    if (result && questions) {
      this.setData({
        result: result,
        totalQuestions: questions.length
      });
    } else {
      // 没有结果，返回首页
      wx.showToast({
        title: '没有获取到结果',
        icon: 'none',
        duration: 2000,
        complete: () => {
          wx.reLaunch({ url: '/pages/index/index' });
        }
      });
    }
  },

  playAgain() {
    wx.redirectTo({
      url: '/pages/topic-setting/index'
    });
  },

  goHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  }
});
