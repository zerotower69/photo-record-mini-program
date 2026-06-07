// ========================================
// fab-button - 悬浮发布按钮
// 固定右下角，点击跳转发布页
// ========================================

Component({
  options: {
    styleIsolation: 'shared',
  },

  methods: {
    onTap() {
      wx.navigateTo({
        url: '/pages/publish/index',
      });
    },
  },
});