// pages/quiz/index.js
const app = getApp()

Page({
  data: {
    questions: [],
    currentQuestionIndex: 0,
    currentQuestion: null,
    selectedAnswer: null,
    isAnswered: false,
    userAnswers: []
  },

  onLoad: function (options) {
    const questions = app.globalData.currentQuiz;
    if (questions && questions.length > 0) {
      this.setData({
        questions: this.formatQuestions(questions),
        currentQuestion: this.formatQuestions(questions)[0]
      });
    } else {
      // 没有题目，返回上一页
      wx.showToast({
        title: '没有获取到题目',
        icon: 'none',
        duration: 2000,
        complete: () => {
          wx.navigateBack();
        }
      });
    }
  },

  formatQuestions(questions) {
    return questions.map(q => {
      const options = q.options.map((optionText, index) => ({
        text: optionText,
        selected: false,
        isCorrect: false,
        isIncorrect: false,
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

    let isCorrect = false;
    if (options[selectedOptionIndex].text === correctAnswer) {
      isCorrect = true;
    }

    // 更新选项状态以显示反馈
    options.forEach((opt, index) => {
      if (index === selectedOptionIndex) {
        opt.selected = true;
        if (isCorrect) {
          opt.isCorrect = true;
        } else {
          opt.isIncorrect = true;
        }
      } 
      // 如果用户选错了，正确答案也高亮
      if (!isCorrect && opt.text === correctAnswer) {
          opt.isCorrect = true;
      }
    });

    const userAnswer = {
      questionId: currentQuestion._id,
      userAnswer: options[selectedOptionIndex].text,
      isCorrect: isCorrect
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
        isAnswered: false,
        selectedAnswer: null
      });
    } else {
      // 最后一题，提交结果
      this.submitQuiz();
    }
  },

  submitQuiz() {
    wx.showLoading({ title: '正在提交...' });
    
    // 在实际应用中，你可能需要从登录状态中获取userId
    const userId = app.globalData.userInfo ? app.globalData.userInfo._id : 'testUser';

    wx.request({
      url: `${app.globalData.apiBase}/study/submit`,
      method: 'POST',
      data: {
        // topicId 需要从题目信息中获取，这里假设所有题目都来自同一个topic
        topicId: this.data.questions[0].topicId || 'testTopic',
        answers: this.data.userAnswers,
        userId: userId,
        startTime: new Date(), // 应该在答题开始时记录
        endTime: new Date()
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 201 && res.data && res.data.success) {
          app.globalData.quizResult = res.data.data;
          wx.redirectTo({ // 用redirectTo，避免用户返回答题页
            url: '/pages/result/index'
          });
        } else {
          wx.showToast({ title: (res.data && res.data.message) || '提交失败', icon: 'none' });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
        console.error('API request failed', err);
      }
    });
  }
});
