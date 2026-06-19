// ========================================
// publish - 发布/编辑图片集页面
// create 模式：图片选择、上传云存储、表单校验、发布流程
// edit 模式：预填已有数据，支持增删图片，调用 updateCollection
// ========================================

Page({
  data: {
    // 模式
    mode: 'create',    // 'create' | 'edit'
    collectionId: '',  // 编辑模式下的图片集 ID

    images: [],       // 图片列表 [{ tempFileURL, fileID, width, height, uploadStatus }]
    title: '',        // 标题
    tagIds: [],       // 已选标签 ID 列表
    groupId: '',      // 已选分组 ID
    isSubmitting: false, // 是否正在提交

    // 编辑模式：记录原始 fileID 列表，用于检测删除的图片
    originalFileIDs: [],
  },

  onLoad(options) {
    const mode = options.mode || 'create';
    const collectionId = options.id || '';

    this.setData({ mode, collectionId });

    if (mode === 'edit' && collectionId) {
      wx.setNavigationBarTitle({ title: '编辑图片集' });
      this.loadCollectionData(collectionId);
    }
  },

  /**
   * 编辑模式：加载已有图片集数据预填表单
   */
  async loadCollectionData(collectionId) {
    wx.showLoading({ title: '加载中...' });

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollectionDetail',
        data: { collectionId },
      });

      const { code, data } = res.result;
      if (code !== 0) {
        wx.hideLoading();
        wx.showToast({ title: '加载失败', icon: 'none' });
        return;
      }

      const { collection } = data;

      // fileID → tempFileURL 用于预览
      const images = await this.convertToTempURLs(collection.images || []);
      // 标记为已上传成功
      const enrichedImages = images.map((img) => ({
        ...img,
        uploadStatus: 'success',
      }));

      // 记录原始 fileID
      const originalFileIDs = enrichedImages
        .filter((img) => img.fileID)
        .map((img) => img.fileID);

      this.setData({
        images: enrichedImages,
        title: collection.title || '',
        tagIds: collection.tagIds || [],
        groupId: collection.groupId || '',
        originalFileIDs,
      });

      wx.hideLoading();
    } catch (err) {
      console.error('加载图片集数据失败:', err);
      wx.hideLoading();
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
    }
  },

  /**
   * 将 cloud:// fileID 批量转换为临时 HTTPS URL
   */
  async convertToTempURLs(images) {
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
   * 选择图片（1-20 张）
   */
  onChooseImage() {
    const { images } = this.data;
    const remaining = 20 - images.length;

    if (remaining <= 0) {
      wx.showToast({ title: '最多选择20张图片', icon: 'none' });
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
          uploadStatus: 'pending',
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

      this.setData({ [`images[${index}].uploadStatus`]: 'uploading' });

      try {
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
   * 分组变更
   */
  onGroupChange(e) {
    this.setData({ groupId: e.detail.value });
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

    const hasFail = images.some((img) => img.uploadStatus === 'fail');
    if (hasFail) {
      wx.showToast({ title: '有图片上传失败，请重试', icon: 'none' });
      return false;
    }

    const hasUploading = images.some((img) => img.uploadStatus === 'uploading' || img.uploadStatus === 'pending');
    if (hasUploading) {
      wx.showToast({ title: '图片正在上传中，请稍候', icon: 'none' });
      return false;
    }

    return true;
  },

  /**
   * 提交（发布或更新）
   */
  async onSubmit() {
    if (!this.validate()) return;

    this.setData({ isSubmitting: true });

    try {
      const { mode, collectionId, title, images, tagIds, groupId, originalFileIDs } = this.data;

      if (mode === 'edit') {
        const currentFileIDs = images
          .filter((img) => img.fileID)
          .map((img) => img.fileID);
        const deletedFileIDs = originalFileIDs.filter((id) => !currentFileIDs.includes(id));

        const result = await wx.cloud.callFunction({
          name: 'updateCollection',
          data: {
            collectionId,
            title: title.trim(),
            images: images.map((img) => ({
              fileID: img.fileID,
              width: img.width,
              height: img.height,
            })),
            tagIds,
            groupId,
            deletedFileIDs,
          },
        });

        const { code, msg } = result.result;

        if (code === 0) {
          wx.showToast({ title: '保存成功', icon: 'success' });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({ title: msg || '保存失败', icon: 'none' });
        }
      } else {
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
          setTimeout(() => {
            wx.switchTab({ url: '/pages/home/index' });
          }, 1500);
        } else {
          wx.showToast({ title: msg || '发布失败', icon: 'none' });
        }
      }
    } catch (err) {
      console.error('提交失败:', err);
      wx.showToast({ title: '操作失败，请重试', icon: 'none' });
    } finally {
      this.setData({ isSubmitting: false });
    }
  },
});
