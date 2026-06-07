// app.js
import { initCloud } from './utils/cloud';
import { applyTheme, getTheme } from './utils/theme';

App({
  onLaunch() {
    // 初始化云开发
    initCloud();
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
  },
});