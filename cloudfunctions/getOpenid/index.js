// ========================================
// 云函数 - getOpenid
// 通过 wx.login() 获取的 code 换取 openid
// 云开发环境下，cloud.getWXContext() 直接返回 openid
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

/**
 * 获取用户 openid
 * @param {Object} event
 * @param {string} event.code - wx.login() 返回的 code（云开发环境下可省略）
 * @returns {Object} { code, msg, data: { openid, appid, unionid } }
 */
exports.main = async (event, context) => {
  const { OPENID, APPID, UNIONID } = cloud.getWXContext();

  try {
    return {
      code: 0,
      msg: 'success',
      data: {
        openid: OPENID,
        appid: APPID,
        unionid: UNIONID || null,
      },
    };
  } catch (error) {
    console.error('getOpenid error:', error);
    return {
      code: -1,
      msg: error.message || '获取 openid 失败',
      data: null,
    };
  }
};