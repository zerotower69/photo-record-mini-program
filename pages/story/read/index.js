// ========================================
// pages/story/read - 故事阅读页
// 加载故事数据
// ========================================

Page({
  data: {
    story: null,
    loading: true,
    formatTime: '',
  },

  onLoad(options) {
    const { storyId } = options;
    if (!storyId) {
      wx.showToast({ title: '参数错误', icon: 'none' });
      wx.navigateBack();
      return;
    }

    this.setData({ storyId });
    this.loadStory();
  },

  /**
   * 加载故事数据
   */
  async loadStory() {
    const { storyId } = this.data;

    try {
      this.setData({ loading: true });

      const db = wx.cloud.database();
      const res = await db.collection('stories').doc(storyId).get();

      const story = res.data;

      if (!story) {
        wx.showToast({ title: '故事不存在', icon: 'none' });
        wx.navigateBack();
        return;
      }

      // 格式化时间
      const timestamp = story.createTime || 0;
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formatTime = `${year}-${month}-${day}`;

      this.setData({
        story,
        formatTime,
        loading: false,
      });
    } catch (error) {
      console.error('加载故事失败:', error);
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
      this.setData({ loading: false });
    }
  },

  /**
   * 编辑故事
   */
  onEdit() {
    const { story } = this.data;
    if (!story) return;

    wx.navigateTo({
      url: `/pages/story/edit/index?storyId=${story._id}&collectionId=${story.imageCollectionId}`,
    });
  },
});