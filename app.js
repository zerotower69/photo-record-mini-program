// app.js
import { initCloud } from './utils/cloud';
import { applyTheme, getTheme } from './utils/theme';

App({
  onLaunch() {
    // 初始化云开发
    initCloud();

    // 微信登录：获取 code 并通过云函数换取 openid
    wx.login({
      success: (res) => {
        if (res.code) {
          wx.cloud.callFunction({
            name: 'getOpenid',
            data: { code: res.code },
          }).then((result) => {
            const { openid } = result.result.data || {};
            if (openid) {
              this.globalData.openid = openid;
            }
          }).catch((err) => {
            console.error('获取 openid 失败:', err);
          });
        }
      },
      fail: (err) => {
        console.error('wx.login 失败:', err);
      },
    });

    const theme = getTheme();
    applyTheme(theme);

    const updateManager = wx.getUpdateManager();

    updateManager.onCheckForUpdate((res) => {
      // console.log(res.hasUpdate)
    });

    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success(res) {
          if (res.confirm) {
            updateManager.applyUpdate();
          }
        },
      });
    });
  },
  globalData: {
    userInfo: null,
    theme: 'light',
    openid: null,
    appName: '帧思忆',
  },
});