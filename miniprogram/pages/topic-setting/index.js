// pages/topic-setting/index.js
const app = getApp()

Page({
  data: {
    topic: '',
    difficulty: '初级',
    count: 5,
    difficulties: [
      { name: '初级', value: '初级', checked: 'true' },
      { name: '中级', value: '中级' },
      { name: '高级', value: '高级' },
    ],
    counts: [
      { name: '5 题', value: 5, checked: 'true' },
      { name: '10 题', value: 10 },
      { name: '15 题', value: 15 },
    ],
    isLoading: false
  },

  onTopicInput(e) {
    this.setData({
      topic: e.detail.value
    })
  },

  onDifficultyChange(e) {
    this.setData({
      difficulty: e.detail.value
    })
  },

  onCountChange(e) {
    this.setData({
      count: Number(e.detail.value)
    })
  },

  generateQuestions() {
    if (!this.data.topic.trim()) {
      wx.showToast({
        title: '请输入学习主题',
        icon: 'none'
      })
      return
    }

    this.setData({ isLoading: true })

    wx.request({
      url: `${app.globalData.apiBase}/questions/generate`,
      method: 'POST',
      data: {
        topic: this.data.topic,
        difficulty: this.data.difficulty,
        count: this.data.count,
      },
      success: (res) => {
        if (res.data && res.data.success && res.data.data.length > 0) {
          // 将题目数据存储到全局变量或通过URL传递（注意URL长度限制）
          // 为了简单起见，这里先用全局变量
          getApp().globalData.currentQuiz = res.data.data;
          wx.navigateTo({
            url: '/pages/quiz/index'
          })
        } else {
          wx.showToast({
            title: '题目生成失败，请重试',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        console.error('API Error:', err);
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({ isLoading: false })
      }
    })
  }
})
