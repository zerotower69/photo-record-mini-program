// ========================================
// tag-selector - 标签选择器组件
// 标签加载、选中/取消、新建逻辑
// ========================================

Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    // 已选中的标签 ID 列表
    selectedIds: {
      type: Array,
      value: [],
      observer(newVal) {
        this.setData({ _selectedIds: newVal || [] });
      },
    },
  },

  data: {
    tags: [],           // 已有标签列表
    _selectedIds: [],   // 本地选中状态（与 property 同步）
    showInput: false,   // 是否显示新建输入框
    newTagName: '',     // 新建标签名称
  },

  lifetimes: {
    attached() {
      // 初始同步 property 值
      this.setData({ _selectedIds: this.properties.selectedIds || [] });
      this.loadTags();
    },
  },

  methods: {
    /**
     * 加载用户所有标签
     */
    async loadTags() {
      try {
        const db = wx.cloud.database();
        const result = await db.collection('tags')
          .orderBy('createTime', 'desc')
          .get();
        this.setData({ tags: result.data });
      } catch (err) {
        console.error('加载标签失败:', err);
      }
    },

    /**
     * 切换标签选中状态
     */
    onToggleTag(e) {
      const { id } = e.currentTarget.dataset;
      const { _selectedIds } = this.data;
      const index = _selectedIds.indexOf(id);

      let newSelectedIds;
      if (index > -1) {
        newSelectedIds = [..._selectedIds];
        newSelectedIds.splice(index, 1);
      } else {
        newSelectedIds = [..._selectedIds, id];
      }

      // 本地立即更新（视觉立即响应）
      this.setData({ _selectedIds: newSelectedIds });

      // 通知父组件
      this.triggerEvent('change', { selectedIds: newSelectedIds });
    },

    /**
     * 显示新建标签输入框
     */
    onShowInput() {
      this.setData({ showInput: true, newTagName: '' });
    },

    /**
     * 输入框内容变化
     */
    onInputChange(e) {
      this.setData({ newTagName: e.detail.value });
    },

    /**
     * 取消新建
     */
    onCancelInput() {
      this.setData({ showInput: false, newTagName: '' });
    },

    /**
     * 创建新标签
     */
    async onCreateTag() {
      const name = this.data.newTagName.trim();
      if (!name) {
        wx.showToast({ title: '请输入标签名称', icon: 'none' });
        return;
      }

      if (name.length > 20) {
        wx.showToast({ title: '标签名称最多20个字', icon: 'none' });
        return;
      }

      try {
        const db = wx.cloud.database();
        const result = await db.collection('tags').add({
          data: { name, createTime: Date.now() },
        });

        const newTag = { _id: result._id, name, createTime: Date.now() };

        const tags = [newTag, ...this.data.tags];
        const newSelectedIds = [...this.data._selectedIds, newTag._id];

        this.setData({
          tags,
          _selectedIds: newSelectedIds,
          showInput: false,
          newTagName: '',
        });

        this.triggerEvent('change', { selectedIds: newSelectedIds });
      } catch (err) {
        console.error('创建标签失败:', err);
        wx.showToast({ title: '创建标签失败', icon: 'none' });
      }
    },
  },
});
