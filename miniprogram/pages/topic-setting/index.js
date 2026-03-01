// pages/topic-setting/index.js
const app = getApp();

const TEXT = {
  beginner: '\u521d\u7ea7',
  intermediate: '\u4e2d\u7ea7',
  advanced: '\u9ad8\u7ea7',
  inputTopic: '\u8bf7\u8f93\u5165\u5b66\u4e60\u4e3b\u9898',
  generateFailed: '\u9898\u76ee\u751f\u6210\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5',
  allApiFailed: '\u6240\u6709 API \u5730\u5740\u5747\u8fde\u63a5\u5931\u8d25',
  requestTimeout: '\u51fa\u9898\u8d85\u65f6\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5\u6216\u51cf\u5c11\u9898\u91cf',
  backendDown: '\u540e\u7aef\u8fde\u63a5\u5931\u8d25\uff0c\u8bf7\u786e\u8ba4\u540e\u7aef\u670d\u52a1\u5df2\u542f\u52a8',
  unauthorized: '\u767b\u5f55\u5df2\u5931\u6548\uff0c\u8bf7\u91cd\u65b0\u767b\u5f55'
};

Page({
  data: {
    topic: '',
    difficulty: TEXT.beginner,
    count: 5,
    difficulties: [
      { name: TEXT.beginner, value: TEXT.beginner, checked: true },
      { name: TEXT.intermediate, value: TEXT.intermediate },
      { name: TEXT.advanced, value: TEXT.advanced }
    ],
    counts: [
      { name: '5 \u9898', value: 5, checked: true },
      { name: '10 \u9898', value: 10 },
      { name: '15 \u9898', value: 15 }
    ],
    isLoading: false
  },

  onShow() {
    app.requireLogin();
  },

  onTopicInput(e) {
    this.setData({ topic: e.detail.value });
  },

  onDifficultyChange(e) {
    this.setData({ difficulty: e.detail.value });
  },

  onCountChange(e) {
    this.setData({ count: Number(e.detail.value) });
  },

  getApiBaseCandidates() {
    const candidates = [app.globalData.apiBase].concat(app.globalData.apiBaseCandidates || []);
    return [...new Set(candidates.filter(Boolean))];
  },

  requestGenerateWithFallback(payload) {
    const candidates = this.getApiBaseCandidates();

    return new Promise((resolve, reject) => {
      const tryRequest = (index) => {
        if (index >= candidates.length) {
          reject(new Error(TEXT.allApiFailed));
          return;
        }

        const base = candidates[index];
        wx.request({
          url: `${base}/questions/generate`,
          method: 'POST',
          timeout: 120000,
          header: app.getAuthHeader(),
          data: payload,
          success: (res) => {
            if (res.statusCode === 401) {
              reject(new Error('UNAUTHORIZED'));
              return;
            }

            if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
              app.globalData.apiBase = base;
              resolve(res.data.data);
              return;
            }

            const msg = (res.data && res.data.message) || TEXT.generateFailed;
            reject(new Error(msg));
          },
          fail: (err) => {
            const errMsg = err?.errMsg || '';
            const retryable = errMsg.includes('ERR_CONNECTION_REFUSED') || errMsg.includes('request:fail timeout');

            if (retryable && index < candidates.length - 1) {
              tryRequest(index + 1);
              return;
            }

            reject(new Error(errMsg || TEXT.backendDown));
          }
        });
      };

      tryRequest(0);
    });
  },

  generateQuestions() {
    if (!app.requireLogin()) return;

    if (!this.data.topic.trim()) {
      wx.showToast({ title: TEXT.inputTopic, icon: 'none' });
      return;
    }

    this.setData({ isLoading: true });

    const payload = {
      topic: this.data.topic,
      difficulty: this.data.difficulty,
      count: this.data.count
    };

    this.requestGenerateWithFallback(payload)
      .then((questions) => {
        app.globalData.currentQuiz = questions;
        wx.navigateTo({ url: '/pages/quiz/index' });
      })
      .catch((error) => {
        const errorMsg = String(error?.message || '');

        if (errorMsg === 'UNAUTHORIZED') {
          app.clearAuthSession();
          wx.showToast({ title: TEXT.unauthorized, icon: 'none' });
          app.requireLogin();
          return;
        }

        if (errorMsg.includes('timeout')) {
          wx.showToast({ title: TEXT.requestTimeout, icon: 'none', duration: 3000 });
          return;
        }

        wx.showToast({ title: TEXT.backendDown, icon: 'none', duration: 3000 });
      })
      .finally(() => {
        this.setData({ isLoading: false });
      });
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
