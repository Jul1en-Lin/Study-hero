// pages/profile/index.js
const app = getApp();

Page({
  data: {
    loading: false,
    userName: '\u5b66\u4e60\u8005',
    avatarUrl: '',
    stats: {
      total: 0,
      avgScore: 0,
      bestScore: 0
    },
    records: []
  },

  onShow() {
    if (!app.requireLogin()) return;
    this.syncUserFromGlobal();
    this.loadUserProfile();
    this.loadStudyRecords();
  },

  syncUserFromGlobal() {
    const user = app.globalData.userInfo || {};
    this.setData({
      userName: user.nickname || '\u5b66\u4e60\u8005',
      avatarUrl: user.avatar || ''
    });
  },

  loadUserProfile() {
    wx.request({
      url: `${app.globalData.apiBase}/users/profile`,
      method: 'GET',
      header: app.getAuthHeader(),
      success: (res) => {
        if (res.statusCode === 401) {
          app.clearAuthSession();
          wx.showToast({ title: '\u767b\u5f55\u5df2\u8fc7\u671f\uff0c\u8bf7\u91cd\u65b0\u767b\u5f55', icon: 'none' });
          app.requireLogin();
          return;
        }

        const user = res?.data?.data?.user;
        if (res.statusCode === 200 && user && app.globalData.token) {
          app.setAuthSession({ token: app.globalData.token, user });
          this.syncUserFromGlobal();
        }
      }
    });
  },

  loadStudyRecords() {
    this.setData({ loading: true });

    wx.request({
      url: `${app.globalData.apiBase}/study/records`,
      method: 'GET',
      header: app.getAuthHeader(),
      data: { page: 1, size: 20 },
      success: (res) => {
        if (res.statusCode === 401) {
          app.clearAuthSession();
          wx.showToast({ title: '\u767b\u5f55\u5df2\u8fc7\u671f\uff0c\u8bf7\u91cd\u65b0\u767b\u5f55', icon: 'none' });
          app.requireLogin();
          return;
        }

        const list = res?.data?.data?.list || [];
        const records = list.map((item) => ({
          id: item.id,
          score: item.score || 0,
          correctCount: item.correct_count || 0,
          totalQuestions: item.total_questions || 0,
          topicId: item.topic_id || '-',
          startTimeText: this.formatDate(item.start_time)
        }));

        const total = records.length;
        const bestScore = total ? Math.max(...records.map((x) => x.score)) : 0;
        const avgScore = total
          ? Math.round(records.reduce((sum, x) => sum + x.score, 0) / total)
          : 0;

        this.setData({
          records,
          stats: { total, avgScore, bestScore }
        });
      },
      fail: () => {
        wx.showToast({ title: '\u5b66\u4e60\u8bb0\u5f55\u52a0\u8f7d\u5931\u8d25', icon: 'none' });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
  },

  formatDate(value) {
    if (!value) return '-';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '-';

    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    const hh = `${d.getHours()}`.padStart(2, '0');
    const mm = `${d.getMinutes()}`.padStart(2, '0');
    return `${y}-${m}-${day} ${hh}:${mm}`;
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
