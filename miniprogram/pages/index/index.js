// pages/index/index.js
Page({
  data: {},

  onLoad() {
    // 页面加载时执行
  },

  startLearning() {
    wx.navigateTo({
      url: '/pages/topic-setting/index'
    })
  }
})
