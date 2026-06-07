// ========================================
// pages/collection - 图片集详情页
// 加载详情数据、故事列表渲染
// ========================================

Page({
  data: {
    // 图片集数据
    collection: null,
    stories: [],
    displayImages: [],

    // 加载状态
    loading: true,
  },

  onLoad(options) {
    const { id } = options;
    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' });
      wx.navigateBack();
      return;
    }

    this.setData({ collectionId: id });
    this.loadDetail();
  },

  onShow() {
    // 每次显示时刷新（从编辑器返回时数据可能已更新）
    if (this.data.collectionId && !this.data.loading) {
      this.loadDetail();
    }
  },

  /**
   * 加载图片集详情
   */
  async loadDetail() {
    const { collectionId } = this.data;

    try {
      this.setData({ loading: true });

      const res = await wx.cloud.callFunction({
        name: 'getCollectionDetail',
        data: { collectionId },
      });

      const { code, msg, data } = res.result;

      if (code !== 0) {
        wx.showToast({ title: msg || '加载失败', icon: 'none' });
        this.setData({ loading: false });
        return;
      }

      const { collection, stories } = data;

      // 转换图片 fileID 为临时 URL
      const displayImages = await this.convertFileIDsToTempURLs(collection.images || []);

      this.setData({
        collection,
        stories,
        displayImages,
        loading: false,
      });
    } catch (error) {
      console.error('加载详情失败:', error);
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
      this.setData({ loading: false });
    }
  },

  /**
   * 将 cloud:// fileID 批量转换为临时 HTTPS URL
   */
  async convertFileIDsToTempURLs(images) {
    if (!images || images.length === 0) return images;

    const fileIDs = images
      .filter((img) => img.fileID && img.fileID.startsWith('cloud://'))
      .map((img) => img.fileID);

    if (fileIDs.length === 0) return images;

    try {
      const res = await wx.cloud.getTempFileURL({ fileList: fileIDs });
      const fileMap = {};
      (res.fileList || []).forEach((file) => {
        if (file.tempFileURL) {
          fileMap[file.fileID] = file.tempFileURL;
        }
      });

      return images.map((img) => ({
        ...img,
        tempFileURL: fileMap[img.fileID] || '',
      }));
    } catch (err) {
      console.error('转换临时 URL 失败:', err);
      return images;
    }
  },

  /**
   * 新增故事
   */
  onAddStory() {
    const { collectionId } = this.data;
    wx.navigateTo({
      url: `/pages/story/edit/index?collectionId=${collectionId}`,
    });
  },
});