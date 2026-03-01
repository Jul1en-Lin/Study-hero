// pages/quiz/index.js
const app = getApp();

Page({
  data: {
    questions: [],
    currentQuestionIndex: 0,
    currentQuestion: null,
    isAnswered: false,
    userAnswers: [],
    sessionStartTime: ''
  },

  onLoad() {
    if (!app.requireLogin()) return;

    const questions = app.globalData.currentQuiz;
    if (questions && questions.length > 0) {
      const formatted = this.formatQuestions(questions);
      this.setData({
        questions: formatted,
        currentQuestion: formatted[0],
        sessionStartTime: new Date().toISOString()
      });
      return;
    }

    wx.showToast({
      title: '\u672a\u83b7\u53d6\u5230\u9898\u76ee',
      icon: 'none',
      duration: 2000,
      complete: () => wx.navigateBack()
    });
  },

  formatQuestions(questions) {
    return questions.map((q) => {
      const options = (q.options || []).map((optionText) => ({
        text: optionText,
        selected: false,
        isCorrect: false,
        isIncorrect: false
      }));
      return { ...q, options };
    });
  },

  selectOption(e) {
    if (this.data.isAnswered) return;

    const selectedOptionIndex = e.currentTarget.dataset.index;
    const currentQuestion = this.data.currentQuestion;
    const options = currentQuestion.options;
    const correctAnswer = currentQuestion.answer;

    const isCorrect = options[selectedOptionIndex].text === correctAnswer;

    options.forEach((opt, index) => {
      if (index === selectedOptionIndex) {
        opt.selected = true;
        if (isCorrect) {
          opt.isCorrect = true;
        } else {
          opt.isIncorrect = true;
        }
      }

      if (!isCorrect && opt.text === correctAnswer) {
        opt.isCorrect = true;
      }
    });

    const userAnswer = {
      questionId: currentQuestion._id || currentQuestion.id,
      userAnswer: options[selectedOptionIndex].text,
      isCorrect
    };

    this.setData({
      'currentQuestion.options': options,
      isAnswered: true,
      userAnswers: [...this.data.userAnswers, userAnswer]
    });
  },

  nextQuestion() {
    if (this.data.currentQuestionIndex < this.data.questions.length - 1) {
      const nextIndex = this.data.currentQuestionIndex + 1;
      this.setData({
        currentQuestionIndex: nextIndex,
        currentQuestion: this.data.questions[nextIndex],
        isAnswered: false
      });
      return;
    }

    this.submitQuiz();
  },

  submitQuiz() {
    if (!app.requireLogin()) return;

    wx.showLoading({ title: '\u6b63\u5728\u63d0\u4ea4...' });

    const userInfo = app.globalData.userInfo;
    const userId = userInfo?._id;

    if (!userId) {
      wx.hideLoading();
      wx.showToast({ title: '\u8bf7\u5148\u767b\u5f55', icon: 'none' });
      app.requireLogin();
      return;
    }

    const currentQuestion = this.data.currentQuestion;
    if (!currentQuestion || !currentQuestion.topicId) {
      wx.hideLoading();
      wx.showToast({ title: '\u9898\u76ee\u6570\u636e\u5f02\u5e38', icon: 'none' });
      return;
    }

    wx.request({
      url: `${app.globalData.apiBase}/study/submit`,
      method: 'POST',
      header: app.getAuthHeader(),
      data: {
        topicId: currentQuestion.topicId,
        answers: this.data.userAnswers,
        userId,
        startTime: this.data.sessionStartTime || new Date().toISOString(),
        endTime: new Date().toISOString()
      },
      success: (res) => {
        wx.hideLoading();

        if (res.statusCode === 401) {
          app.clearAuthSession();
          wx.showToast({ title: '\u767b\u5f55\u5df2\u5931\u6548\uff0c\u8bf7\u91cd\u65b0\u767b\u5f55', icon: 'none' });
          app.requireLogin();
          return;
        }

        if (res.statusCode === 201 && res.data?.success) {
          app.globalData.quizResult = res.data.data;
          wx.redirectTo({ url: '/pages/result/index' });
          return;
        }

        wx.showToast({ title: res.data?.message || '\u63d0\u4ea4\u5931\u8d25', icon: 'none' });
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '\u7f51\u7edc\u9519\u8bef', icon: 'none' });
      }
    });
  }
});
