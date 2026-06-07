// ========================================
// 导航栏高度计算工具
// 用于页面 content 区域避开安全区
// ========================================

/**
 * 获取导航栏总高度（状态栏 + 导航栏内容）
 * 与 TDesign navbar 组件计算方式一致
 * @returns {number} 导航栏总高度 (px)
 */
function getNavbarTotalHeight() {
  const { statusBarHeight } = wx.getWindowInfo();
  const menuButton = wx.getMenuButtonBoundingClientRect();
  // TDesign navbar 高度计算公式
  const navbarContentHeight =
    (menuButton.top - statusBarHeight) * 2 + menuButton.height;
  return statusBarHeight + navbarContentHeight;
}

export { getNavbarTotalHeight };