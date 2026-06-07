Page({
  data: {
    keyword: '',
    results: [],
    searched: false,
    loading: false,
  },

  /**
   * 执行搜索
   */
  async onSearch(e) {
    const keyword = (e.detail.value || '').trim();
    if (!keyword) return;

    this.setData({ keyword, loading: true });

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollections',
        data: {
          keyword,
          pageSize: 50,
          pageNum: 1,
        },
      });

      if (res.result.code === 0) {
        const { list = [] } = res.result.data || {};

        // 处理封面图
        const results = list.map((item) => ({
          ...item,
          coverUrl: (item.images && item.images.length > 0) ? item.images[0] : '',
        }));

        this.setData({ results, searched: true, loading: false });
      } else {
        console.error('搜索失败:', res.result.msg);
        this.setData({ searched: true, loading: false });
      }
    } catch (error) {
      console.error('搜索异常:', error);
      this.setData({ searched: true, loading: false });
    }
  },

  /**
   * 清空搜索
   */
  onClear() {
    this.setData({
      keyword: '',
      results: [],
      searched: false,
    });
  },

  /**
   * 点击结果跳转图片集详情
   */
  onResultTap(e) {
    const { id } = e.currentTarget.dataset;
    if (id) {
      wx.navigateTo({ url: `/pages/collection/index?id=${id}` });
    }
  },
});
