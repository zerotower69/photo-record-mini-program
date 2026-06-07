// ========================================
// 主题切换工具
// 通过 wx.getStorageSync/setStorageSync 持久化主题设置
// 使用 page[data-theme] 属性选择器切换 CSS 变量
// ========================================

const THEME_KEY = 'gb-theme';
const DEFAULT_THEME = 'light';

/**
 * 获取当前主题
 * @returns {string} 'light' | 'dark'
 */
function getTheme() {
  return wx.getStorageSync(THEME_KEY) || DEFAULT_THEME;
}

/**
 * 设置主题（持久化存储）
 * @param {string} theme - 'light' | 'dark'
 */
function setTheme(theme) {
  wx.setStorageSync(THEME_KEY, theme);
  applyTheme(theme);
}

/**
 * 应用主题到当前页面和 tab-bar
 * @param {string} theme - 'light' | 'dark'
 */
function applyTheme(theme) {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  if (currentPage) {
    currentPage.setData({ theme });
  }

  // 更新全局主题状态
  const app = getApp();
  if (app) {
    app.globalData.theme = theme;
  }

  // 更新自定义 tab-bar
  const tabBar = app ? app.globalData._tabBar : null;
  if (tabBar && tabBar.setData) {
    tabBar.setData({ _theme: theme });
  }
}

export { getTheme, setTheme, applyTheme };
