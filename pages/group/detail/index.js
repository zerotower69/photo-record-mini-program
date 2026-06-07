Page({
  data: {
    groupId: '',
    groupInfo: {},
    collections: [],
    leftList: [],
    rightList: [],
    totalCount: 0,
    loaded: false,
    loading: false,
    hasMore: true,
    pageNum: 1,
    pageSize: 20,
  },

  onLoad(options) {
    const groupId = options.groupId || '';
    this.setData({ groupId });

    if (groupId) {
      this.loadGroupInfo();
      this.loadCollections();
    }
  },

  /**
   * 加载分组信息
   */
  async loadGroupInfo() {
    try {
      const db = wx.cloud.database();
      const result = await db.collection('groups').doc(this.data.groupId).get();
      this.setData({ groupInfo: result.data || {} });
    } catch (error) {
      console.error('加载分组信息失败:', error);
    }
  },

  /**
   * 加载分组下的图片集（瀑布流）
   */
  async loadCollections() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollections',
        data: {
          groupId: this.data.groupId,
          pageNum: this.data.pageNum,
          pageSize: this.data.pageSize,
        },
      });

      if (res.result.code !== 0) {
        console.error('加载图片集失败:', res.result.msg);
        return;
      }

      const { list = [], total = 0, hasMore = false } = res.result.data || {};

      // 双列瀑布流分配
      const { leftList, rightList, collections } = this.data;
      const newCollections = [...collections, ...list];

      const newLeft = [...leftList];
      const newRight = [...rightList];

      for (const item of list) {
        if (newLeft.length <= newRight.length) {
          newLeft.push(item);
        } else {
          newRight.push(item);
        }
      }

      this.setData({
        collections: newCollections,
        leftList: newLeft,
        rightList: newRight,
        totalCount: total,
        hasMore,
        pageNum: this.data.pageNum + 1,
        loaded: true,
        loading: false,
      });
    } catch (error) {
      console.error('加载图片集失败:', error);
      this.setData({ loaded: true, loading: false });
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({
      collections: [],
      leftList: [],
      rightList: [],
      pageNum: 1,
      hasMore: true,
      loaded: false,
    });
    this.loadCollections().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 上拉加载更多
   */
  onReachBottom() {
    this.loadCollections();
  },
});
