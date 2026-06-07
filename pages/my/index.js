Page({
  data: {
    stats: {
      collectionCount: 0,
      storyCount: 0,
    },
  },

  onShow() {
    this.loadStats();
  },

  /**
   * 加载统计数据
   */
  async loadStats() {
    try {
      const db = wx.cloud.database();

      const [collectionResult, storyResult] = await Promise.all([
        db.collection('image_collections').count(),
        db.collection('stories').count(),
      ]);

      this.setData({
        stats: {
          collectionCount: collectionResult.total || 0,
          storyCount: storyResult.total || 0,
        },
      });
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  },

  /**
   * 跳转标签管理
   */
  onNavigateToTags() {
    wx.navigateTo({ url: '/pages/tags/index' });
  },

  /**
   * 跳转分组管理
   */
  onNavigateToGroups() {
    wx.navigateTo({ url: '/pages/groups/index' });
  },

  /**
   * 跳转设置
   */
  onNavigateToSetting() {
    wx.navigateTo({ url: '/pages/setting/index' });
  },
});
