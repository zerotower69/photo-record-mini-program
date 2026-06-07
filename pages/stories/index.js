Page({
  data: {
    stories: [],
    collections: [],
    filterCollectionId: '',
    filteredStories: [],
    loaded: false,
    refreshing: false,
  },

  async onShow() {
    await this.loadData();
  },

  /**
   * 下拉刷新
   */
  async onRefresh() {
    this.setData({ refreshing: true });
    await this.loadData();
    this.setData({ refreshing: false });
  },

  /**
   * 加载故事和图片集数据
   */
  async loadData() {
    try {
      const db = wx.cloud.database();

      // 并行加载故事和图片集
      const [storiesResult, collectionsRes] = await Promise.all([
        db.collection('stories').orderBy('updateTime', 'desc').get(),
        wx.cloud.callFunction({
          name: 'getCollections',
          data: { pageSize: 200, pageNum: 1 },
        }),
      ]);

      const rawStories = storiesResult.data || [];
      const stories = rawStories.map((story) => ({
        ...story,
        contentPreview: story.content
          ? (story.content.length > 50 ? story.content.substring(0, 50) + '...' : story.content)
          : '',
      }));

      // 从云函数结果中提取图片集用于筛选栏
      const collections = (collectionsRes.result && collectionsRes.result.code === 0)
        ? (collectionsRes.result.data.list || [])
        : [];

      this.setData({
        stories,
        collections,
        loaded: true,
      });

      this.applyFilter();
    } catch (error) {
      console.error('加载故事失败:', error);
      this.setData({ loaded: true });
    }
  },

  /**
   * 按图片集筛选
   */
  onFilterByCollection(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({ filterCollectionId: id }, () => {
      this.applyFilter();
    });
  },

  /**
   * 清除筛选
   */
  onClearFilter() {
    this.setData({ filterCollectionId: '' }, () => {
      this.applyFilter();
    });
  },

  /**
   * 应用筛选
   */
  applyFilter() {
    const { stories, filterCollectionId } = this.data;

    if (!filterCollectionId) {
      this.setData({ filteredStories: stories });
    } else {
      this.setData({
        filteredStories: stories.filter(
          (s) => s.imageCollectionId === filterCollectionId,
        ),
      });
    }
  },

  /**
   * 点击故事跳转到对应图片集详情
   */
  onStoryTap(e) {
    const { id } = e.currentTarget.dataset;
    if (id) {
      wx.navigateTo({ url: `/pages/collection/index?id=${id}` });
    }
  },
});
