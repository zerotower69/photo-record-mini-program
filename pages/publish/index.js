// ========================================
// publish - 发布图片集页面
// 图片选择、上传云存储、表单校验、发布流程
// ========================================

Page({
  data: {
    images: [],       // 图片列表 [{ tempFileURL, fileID, width, height, uploadStatus }]
    title: '',        // 标题
    tagIds: [],       // 已选标签 ID 列表
    groupId: '',      // 已选分组 ID
    groups: [],       // 分组列表
    isSubmitting: false, // 是否正在提交
  },

  onLoad() {
    this.loadGroups();
  },

  /**
   * 加载分组列表
   */
  async loadGroups() {
    try {
      const db = wx.cloud.database();
      const result = await db.collection('groups')
        .orderBy('createTime', 'desc')
        .get();
      this.setData({ groups: result.data });
    } catch (err) {
      console.error('加载分组失败:', err);
    }
  },

  /**
   * 选择图片（1-9 张）
   */
  onChooseImage() {
    const { images } = this.data;
    const remaining = 9 - images.length;

    if (remaining <= 0) {
      wx.showToast({ title: '最多选择9张图片', icon: 'none' });
      return;
    }

    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = res.tempFiles.map((file) => ({
          tempFileURL: file.tempFilePath,
          fileID: '',
          width: file.width || 0,
          height: file.height || 0,
          uploadStatus: 'pending', // pending | uploading | success | fail
        }));

        const allImages = [...images, ...newImages];
        this.setData({ images: allImages });

        // 自动上传新图片
        this.uploadImages(newImages.map((img) => img.tempFileURL));
      },
    });
  },

  /**
   * 上传图片到云存储
   * @param {string[]} tempFileURLs - 待上传的临时文件路径
   */
  async uploadImages(tempFileURLs) {
    const { images } = this.data;

    for (const tempFileURL of tempFileURLs) {
      const index = images.findIndex((img) => img.tempFileURL === tempFileURL);
      if (index === -1) continue;

      // 标记为上传中
      this.setData({ [`images[${index}].uploadStatus`]: 'uploading' });

      try {
        // 生成云存储路径
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        const cloudPath = `images/${timestamp}_${random}.jpg`;

        const uploadResult = await wx.cloud.uploadFile({
          cloudPath,
          filePath: tempFileURL,
        });

        this.setData({
          [`images[${index}].fileID`]: uploadResult.fileID,
          [`images[${index}].uploadStatus`]: 'success',
        });
      } catch (err) {
        console.error('图片上传失败:', err);
        this.setData({ [`images[${index}].uploadStatus`]: 'fail' });
      }
    }
  },

  /**
   * 重试上传
   */
  onRetryUpload(e) {
    const { index } = e.currentTarget.dataset;
    const { images } = this.data;
    const img = images[index];
    if (img && img.tempFileURL) {
      this.uploadImages([img.tempFileURL]);
    }
  },

  /**
   * 删除图片
   */
  onDeleteImage(e) {
    const { index } = e.currentTarget.dataset;
    const { images } = this.data;
    const newImages = [...images];
    newImages.splice(index, 1);
    this.setData({ images: newImages });
  },

  /**
   * 标题输入
   */
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  /**
   * 标签变更
   */
  onTagChange(e) {
    this.setData({ tagIds: e.detail.selectedIds });
  },

  /**
   * 选择分组（单选）
   */
  onSelectGroup(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({ groupId: id });
  },

  /**
   * 清除分组选择
   */
  onClearGroup() {
    this.setData({ groupId: '' });
  },

  /**
   * 表单校验
   */
  validate() {
    const { title, images } = this.data;

    if (!title || title.trim() === '') {
      wx.showToast({ title: '请输入标题', icon: 'none' });
      return false;
    }

    if (images.length === 0) {
      wx.showToast({ title: '请选择至少一张图片', icon: 'none' });
      return false;
    }

    // 检查是否有上传失败的图片
    const hasFail = images.some((img) => img.uploadStatus === 'fail');
    if (hasFail) {
      wx.showToast({ title: '有图片上传失败，请重试', icon: 'none' });
      return false;
    }

    // 检查是否有正在上传的图片
    const hasUploading = images.some((img) => img.uploadStatus === 'uploading' || img.uploadStatus === 'pending');
    if (hasUploading) {
      wx.showToast({ title: '图片正在上传中，请稍候', icon: 'none' });
      return false;
    }

    return true;
  },

  /**
   * 提交发布
   */
  async onSubmit() {
    if (!this.validate()) return;

    this.setData({ isSubmitting: true });

    try {
      const { title, images, tagIds, groupId } = this.data;

      const result = await wx.cloud.callFunction({
        name: 'publishCollection',
        data: {
          title: title.trim(),
          images: images.map((img) => ({
            fileID: img.fileID,
            width: img.width,
            height: img.height,
          })),
          tagIds,
          groupId,
        },
      });

      const { code, msg } = result.result;

      if (code === 0) {
        wx.showToast({ title: '发布成功', icon: 'success' });
        // 延迟跳转，让用户看到成功提示
        setTimeout(() => {
          wx.switchTab({ url: '/pages/home/index' });
        }, 1500);
      } else {
        wx.showToast({ title: msg || '发布失败', icon: 'none' });
      }
    } catch (err) {
      console.error('发布失败:', err);
      wx.showToast({ title: '发布失败，请重试', icon: 'none' });
    } finally {
      this.setData({ isSubmitting: false });
    }
  },
});