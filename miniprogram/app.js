App({
  onLaunch() {
    // 小程序启动时执行
    console.log('App Launch')
    
    // TODO: 实现真实的微信登录
    // 临时方案：生成临时用户ID以确保功能可用
    this.generateTempUser();
  },
  
  generateTempUser() {
    // 检查是否已有临时用户ID
    let tempUserId = wx.getStorageSync('tempUserId');
    if (!tempUserId) {
      // 生成符合UUID格式的临时用户ID
      // 格式: 8-4-4-4-12 的十六进制字符串
      const segments = [8, 4, 4, 4, 12];
      tempUserId = segments.map(length => {
        return Math.random().toString(16).substr(2, length).padStart(length, '0');
      }).join('-');
      wx.setStorageSync('tempUserId', tempUserId);
    }
    
    // 创建临时用户信息
    this.globalData.userInfo = {
      _id: tempUserId,
      nickname: '临时用户',
      avatar: '/assets/default-avatar.png',
      isTempUser: true // 标记为临时用户
    };
    
    console.log('临时用户ID:', tempUserId);
  },
  
  // 真实登录方法（待实现）
  async loginWithWeChat() {
    // TODO: 实现微信登录
    // 1. 调用 wx.login 获取code
    // 2. 发送到后端换取openid
    // 3. 创建或更新用户信息
    // 4. 替换临时用户信息
  },
  
  globalData: {
    userInfo: null,
    // 后端API的基础地址
    apiBase: 'http://localhost:3000/api' 
  }
})
