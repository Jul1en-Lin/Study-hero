App({
  onLaunch() {
    // 小程序启动时执行
    console.log('App Launch')
  },
  globalData: {
    userInfo: null,
    // 后端API的基础地址
    apiBase: 'http://localhost:3000/api' 
  }
})
