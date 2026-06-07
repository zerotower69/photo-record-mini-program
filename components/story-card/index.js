// ========================================
// story-card - 故事卡片组件
// 展示标题、内容预览、简介标记
// ========================================

Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** 故事数据 */
    story: {
      type: Object,
      value: {},
    },
  },

  data: {
    previewText: '',
    formatTime: '',
  },

  observers: {
    'story'(story) {
      if (!story) return;

      // 内容预览（前 50 字）
      const content = story.content || '';
      const previewText = content.length > 50
        ? content.substring(0, 50) + '...'
        : content;

      // 格式化时间
      const timestamp = story.createTime || story.updateTime || 0;
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formatTime = `${year}-${month}-${day}`;

      this.setData({ previewText, formatTime });
    },
  },

  methods: {
    /** 点击卡片跳转故事阅读页 */
    onCardTap() {
      const { story } = this.data;
      if (!story || !story._id) return;

      wx.navigateTo({
        url: `/pages/story/read/index?storyId=${story._id}`,
      });
    },
  },
});