Page({
  data: {
    tags: [],
    swipeRight: [{ text: '删除', className: 'swipe-delete-btn' }],

    // 新增/编辑弹窗
    dialogVisible: false,
    dialogTitle: '新增标签',
    inputValue: '',
    editingTagId: '',

    // 删除弹窗
    deleteDialogVisible: false,
    deleteTargetId: '',
    deleteTargetName: '',
  },

  onShow() {
    this.loadTags();
  },

  /**
   * 加载标签列表，同时统计每个标签关联的图片集数量
   */
  async loadTags() {
    try {
      const db = wx.cloud.database();
      const _ = db.command;

      // 获取所有标签
      const tagsResult = await db.collection('tags')
        .orderBy('createTime', 'asc')
        .get();

      const tags = tagsResult.data;

      // 统计每个标签关联的图片集数量
      for (const tag of tags) {
        const countResult = await db.collection('image_collections')
          .where({ tagIds: _.in([tag._id]) })
          .count();
        tag.collectionCount = countResult.total;
      }

      this.setData({ tags });
    } catch (error) {
      console.error('加载标签失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  /**
   * 新增标签
   */
  onAddTag() {
    this.setData({
      dialogVisible: true,
      dialogTitle: '新增标签',
      inputValue: '',
      editingTagId: '',
    });
  },

  /**
   * 编辑标签
   */
  onEditTag(e) {
    const { index } = e.currentTarget.dataset;
    const tag = this.data.tags[index];
    this.setData({
      dialogVisible: true,
      dialogTitle: '编辑标签',
      inputValue: tag.name,
      editingTagId: tag._id,
    });
  },

  /**
   * 长按删除标签
   */
  onDeleteTag(e) {
    const { index } = e.currentTarget.dataset;
    const tag = this.data.tags[index];
    this.setData({
      deleteDialogVisible: true,
      deleteTargetId: tag._id,
      deleteTargetName: tag.name,
    });
  },

  /**
   * 输入框变化
   */
  onInputChange(e) {
    this.setData({ inputValue: e.detail.value });
  },

  /**
   * 确认新增/编辑
   */
  async onDialogConfirm() {
    const { inputValue, editingTagId } = this.data;
    const name = inputValue.trim();

    if (!name) {
      wx.showToast({ title: '名称不能为空', icon: 'none' });
      return;
    }

    try {
      if (editingTagId) {
        // 编辑
        const res = await wx.cloud.callFunction({
          name: 'manageTag',
          data: { action: 'update', tagId: editingTagId, name },
        });

        if (res.result.code !== 0) {
          wx.showToast({ title: res.result.msg || '更新失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '更新成功', icon: 'success' });
      } else {
        // 新增
        const res = await wx.cloud.callFunction({
          name: 'manageTag',
          data: { action: 'create', name },
        });

        if (res.result.code !== 0) {
          wx.showToast({ title: res.result.msg || '创建失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '创建成功', icon: 'success' });
      }

      this.setData({ dialogVisible: false });
      this.loadTags();
    } catch (error) {
      console.error('操作标签失败:', error);
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  },

  /**
   * 关闭弹窗
   */
  onDialogClose() {
    this.setData({ dialogVisible: false });
  },

  /**
   * 确认删除
   */
  async onDeleteConfirm() {
    const { deleteTargetId } = this.data;

    try {
      const res = await wx.cloud.callFunction({
        name: 'manageTag',
        data: { action: 'delete', tagId: deleteTargetId },
      });

      if (res.result.code !== 0) {
        wx.showToast({ title: res.result.msg || '删除失败', icon: 'none' });
        return;
      }

      wx.showToast({ title: '删除成功', icon: 'success' });
      this.setData({ deleteDialogVisible: false });
      this.loadTags();
    } catch (error) {
      console.error('删除标签失败:', error);
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  /**
   * 关闭删除弹窗
   */
  onDeleteDialogClose() {
    this.setData({ deleteDialogVisible: false });
  },
});
