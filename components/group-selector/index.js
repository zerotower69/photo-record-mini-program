Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    value: {
      type: String,
      value: '',
      observer(newVal) {
        const group = this.data.groups.find((g) => g._id === newVal);
        this.setData({
          selectedId: newVal || '',
          selectedName: group ? group.name : '',
        });
      },
    },
  },

  data: {
    groups: [],
    selectedId: '',
    selectedName: '',
    showPopup: false,
    showCreate: false,
    inputName: '',
    inputDesc: '',
  },

  lifetimes: {
    attached() {
      this.loadGroups();
    },
  },

  methods: {
    async loadGroups() {
      try {
        const db = wx.cloud.database();
        const result = await db.collection('groups')
          .orderBy('createTime', 'desc')
          .get();
        const groups = result.data;
        const group = groups.find((g) => g._id === this.data.selectedId);
        this.setData({ groups, selectedName: group ? group.name : '' });
      } catch (err) {
        console.error('加载分组失败:', err);
      }
    },

    onOpenPopup() {
      this.setData({ showPopup: true, showCreate: false });
    },

    onPopupChange(e) {
      this.setData({ showPopup: e.detail.visible });
    },

    onSelect(e) {
      const { id } = e.currentTarget.dataset;
      const group = this.data.groups.find((g) => g._id === id);
      this.setData({
        selectedId: id,
        selectedName: group ? group.name : '',
        showPopup: false,
      });
      this.triggerEvent('change', { value: id });
    },

    onClear() {
      this.setData({ selectedId: '', selectedName: '', showPopup: false });
      this.triggerEvent('change', { value: '' });
    },

    // 新建分组
    onShowCreate() {
      this.setData({ showCreate: true, inputName: '', inputDesc: '' });
    },

    onCancelCreate() {
      this.setData({ showCreate: false, inputName: '', inputDesc: '' });
    },

    onNameChange(e) {
      this.setData({ inputName: e.detail.value });
    },

    onDescChange(e) {
      this.setData({ inputDesc: e.detail.value });
    },

    async onCreateConfirm() {
      const name = this.data.inputName.trim();
      if (!name) {
        wx.showToast({ title: '名称不能为空', icon: 'none' });
        return;
      }
      if (name.length > 8) {
        wx.showToast({ title: '名称最多8个字', icon: 'none' });
        return;
      }

      try {
        const res = await wx.cloud.callFunction({
          name: 'manageGroup',
          data: {
            action: 'create',
            name,
            description: this.data.inputDesc.trim(),
          },
        });

        if (res.result.code !== 0) {
          wx.showToast({ title: res.result.msg || '创建失败', icon: 'none' });
          return;
        }

        const { groupId } = res.result.data;
        wx.showToast({ title: '创建成功', icon: 'success' });

        // 刷新列表并自动选中
        await this.loadGroups();
        const group = this.data.groups.find((g) => g._id === groupId);
        this.setData({
          selectedId: groupId,
          selectedName: group ? group.name : name,
          showCreate: false,
          inputName: '',
          inputDesc: '',
        });
        this.triggerEvent('change', { value: groupId });
      } catch (err) {
        console.error('创建分组失败:', err);
        wx.showToast({ title: '创建失败', icon: 'none' });
      }
    },
  },
});
