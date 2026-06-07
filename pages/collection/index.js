// ========================================
// pages/collection - 图片集详情页
// 加载详情数据、故事列表渲染、浮动按钮组（编辑/新增/删除）
// ========================================

Page({
  data: {
    // 图片集数据
    collection: null,
    stories: [],
    displayImages: [],

    // 加载状态
    loading: true,

    // FAB 状态
    fabExpanded: false,

    // 删除确认
    showDeleteDialog: false,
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
    // 从编辑/新增页面返回时才刷新
    if (this._needRefresh) {
      this._needRefresh = false;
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

  // ========================================
  // FAB 浮动按钮组
  // ========================================

  /** 切换展开/收起 */
  onFabToggle() {
    this.setData({ fabExpanded: !this.data.fabExpanded });
  },

  /** 编辑图片集 → 跳转发布页（编辑模式） */
  onEditCollection() {
    this.setData({ fabExpanded: false });
    this._needRefresh = true;
    const { collectionId } = this.data;
    wx.navigateTo({
      url: `/pages/publish/index?mode=edit&id=${collectionId}`,
    });
  },

  /** 新增故事 */
  onAddStory() {
    this.setData({ fabExpanded: false });
    this._needRefresh = true;
    const { collectionId } = this.data;
    wx.navigateTo({
      url: `/pages/story/edit/index?collectionId=${collectionId}`,
    });
  },

  /** 删除图片集 — 弹出确认对话框 */
  onDeleteCollection() {
    this.setData({ fabExpanded: false, showDeleteDialog: true });
  },

  /** 确认删除 */
  async onConfirmDelete() {
    this.setData({ showDeleteDialog: false });

    const { collectionId } = this.data;
    wx.showLoading({ title: '删除中...' });

    try {
      const res = await wx.cloud.callFunction({
        name: 'deleteCollection',
        data: { collectionId },
      });

      const { code, msg } = res.result;

      if (code === 0) {
        wx.showToast({ title: '已删除', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.hideLoading();
        wx.showToast({ title: msg || '删除失败', icon: 'none' });
      }
    } catch (err) {
      console.error('删除失败:', err);
      wx.hideLoading();
      wx.showToast({ title: '删除失败，请重试', icon: 'none' });
    }
  },

  /** 取消删除 */
  onCancelDelete() {
    this.setData({ showDeleteDialog: false });
  },
});