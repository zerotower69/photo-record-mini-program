// ========================================
// 云开发初始化工具
// ========================================

import config from '../config';

/**
 * 初始化微信云开发环境
 * 应在 app.onLaunch 中调用
 */
function initCloud() {
  if (!wx.cloud) {
    console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    return;
  }

  wx.cloud.init({
    env: config.cloudEnv,
    traceUser: true,
  });
}

export { initCloud };