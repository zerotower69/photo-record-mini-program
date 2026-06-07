// ========================================
// pages/story/edit - 故事编辑器
// 编辑器逻辑、AI 调用、保存逻辑
// ========================================

Page({
  data: {
    // 编辑模式
    storyId: '',
    collectionId: '',
    isEdit: false,

    // 表单数据
    title: '',
    content: '',
    isIntro: false,

    // AI 功能
    aiPrompt: '',
    aiGenerating: false,
    collectionImages: [],
    selectedImageIndexes: [],

    // 保存状态
    saving: false,

    // 全屏编辑
    fullscreenEdit: false,
  },

  onLoad(options) {
    const { storyId, collectionId } = options;

    this.setData({
      collectionId: collectionId || '',
      storyId: storyId || '',
      isEdit: !!storyId,
    });

    if (storyId) {
      this.loadStory(storyId);
    }

    // TODO: AI 功能临时注释，恢复时取消注释
    // if (collectionId) {
    //   this.loadCollectionImages(collectionId);
    // }
  },

  /**
   * 加载已有故事（编辑模式）
   */
  async loadStory(storyId) {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('stories').doc(storyId).get();
      const story = res.data;

      if (story) {
        this.setData({
          title: story.title || '',
          content: story.content || '',
          isIntro: story.isIntro || false,
          collectionId: story.imageCollectionId || '',
        });

        // 加载图片集图片
        if (story.imageCollectionId) {
          this.loadCollectionImages(story.imageCollectionId);
        }
      }
    } catch (error) {
      console.error('加载故事失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  /**
   * 加载图片集的图片（用于 AI 功能）
   */
  // TODO: AI 功能临时注释
  /*
  async loadCollectionImages(collectionId) {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('image_collections').doc(collectionId).get();
      const collection = res.data;

      if (collection && collection.images) {
        const images = collection.images || [];
        const fileIDs = images
          .filter((img) => img.fileID && img.fileID.startsWith('cloud://'))
          .map((img) => img.fileID);

        if (fileIDs.length > 0) {
          try {
            const tempRes = await wx.cloud.getTempFileURL({ fileList: fileIDs });
            const fileMap = {};
            (tempRes.fileList || []).forEach((file) => {
              if (file.tempFileURL) {
                fileMap[file.fileID] = file.tempFileURL;
              }
            });

            const collectionImages = images.map((img) => ({
              ...img,
              tempFileURL: fileMap[img.fileID] || '',
            }));

            this.setData({ collectionImages });
          } catch (e) {
            this.setData({ collectionImages: images });
          }
        } else {
          this.setData({ collectionImages: images });
        }
      }
    } catch (error) {
      console.error('加载图片集失败:', error);
    }
  },
  */

  // ---- 表单输入 ----

  onTitleChange(e) {
    this.setData({ title: e.detail.value });
  },

  onContentChange(e) {
    this.setData({ content: e.detail.value });
  },

  onIntroChange(e) {
    this.setData({ isIntro: e.detail.checked });
  },

  // ---- 全屏编辑 ----

  /**
   * 进入全屏编辑模式
   */
  onEnterFullscreen() {
    this.setData({ fullscreenEdit: true });
  },

  /**
   * 退出全屏编辑模式
   */
  onExitFullscreen() {
    this.setData({ fullscreenEdit: false });
  },

  // ---- AI 功能 ----

  // TODO: AI 功能临时注释，恢复时取消下面所有注释
  /*
  onAiPromptChange(e) {
    this.setData({ aiPrompt: e.detail.value });
  },

  onSelectImage(e) {
    const { index } = e.currentTarget.dataset;
    const { selectedImageIndexes } = this.data;
    const idx = selectedImageIndexes.indexOf(index);

    if (idx > -1) {
      selectedImageIndexes.splice(idx, 1);
    } else {
      selectedImageIndexes.push(index);
    }

    this.setData({ selectedImageIndexes: [...selectedImageIndexes] });
  },

  async onAiGenerate() {
    const { aiPrompt, selectedImageIndexes, collectionImages } = this.data;

    if (!aiPrompt.trim()) {
      wx.showToast({ title: '请输入提示词', icon: 'none' });
      return;
    }

    this.setData({ aiGenerating: true });

    try {
      const imageFileIDs = selectedImageIndexes.map((idx) => {
        const img = collectionImages[idx];
        return img ? img.fileID : null;
      }).filter(Boolean);

      const res = await wx.cloud.callFunction({
        name: 'aiGenerate',
        data: {
          prompt: aiPrompt.trim(),
          imageFileIDs,
        },
      });

      const { code, msg, data } = res.result;

      if (code !== 0) {
        wx.showToast({ title: msg || 'AI 生成失败', icon: 'none' });
        this.setData({ aiGenerating: false });
        return;
      }

      const generatedContent = data.content || '';
      const newContent = this.data.content
        ? this.data.content + '\n\n' + generatedContent
        : generatedContent;

      this.setData({
        content: newContent,
        aiGenerating: false,
        aiPrompt: '',
      });

      wx.showToast({ title: '生成成功', icon: 'success' });
    } catch (error) {
      console.error('AI 生成失败:', error);
      wx.showToast({ title: 'AI 生成失败，请重试', icon: 'none' });
      this.setData({ aiGenerating: false });
    }
  },
  */

  // ---- 保存 ----

  /**
   * 保存故事
   */
  async onSave() {
    const { title, content, isIntro, isEdit, storyId, collectionId } = this.data;

    if (!title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' });
      return;
    }

    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    this.setData({ saving: true });

    try {
      let res;

      if (isEdit) {
        // 编辑模式：调用 updateStory
        res = await wx.cloud.callFunction({
          name: 'updateStory',
          data: {
            storyId,
            title: title.trim(),
            content: content.trim(),
            isIntro,
          },
        });
      } else {
        // 新增模式：调用 addStory
        res = await wx.cloud.callFunction({
          name: 'addStory',
          data: {
            imageCollectionId: collectionId,
            title: title.trim(),
            content: content.trim(),
            isIntro,
          },
        });
      }

      const { code, msg } = res.result;

      if (code !== 0) {
        wx.showToast({ title: msg || '保存失败', icon: 'none' });
        this.setData({ saving: false });
        return;
      }

      wx.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1000);
    } catch (error) {
      console.error('保存失败:', error);
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
      this.setData({ saving: false });
    }
  },
});