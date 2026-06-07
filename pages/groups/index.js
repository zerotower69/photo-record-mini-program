import store from '~/store/index'
import { syncGroupsWithTabs } from '~/utils/homeTabs'

Page({
  data: {
    groups: [],

    // 新增/编辑弹窗
    dialogVisible: false,
    dialogTitle: '新增分组',
    inputName: '',
    inputDesc: '',
    editingGroupId: '',

    // 删除弹窗
    deleteDialogVisible: false,
    deleteTargetId: '',
    deleteTargetName: '',
  },

  onShow() {
    this.loadGroups();
  },

  /**
   * 加载分组列表
   */
  async loadGroups() {
    try {
      const db = wx.cloud.database();

      const groupsResult = await db.collection('groups')
        .orderBy('createTime', 'asc')
        .get();

      const groups = groupsResult.data;

      // 统计每个分组关联的图片集数量
      const _ = db.command;
      for (const group of groups) {
        const countResult = await db.collection('image_collections')
          .where({ groupIds: _.in([group._id]) })
          .count();
        group.collectionCount = countResult.total;
      }

      this.setData({ groups });
    } catch (error) {
      console.error('加载分组失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  /**
   * 新增分组
   */
  onAddGroup() {
    this.setData({
      dialogVisible: true,
      dialogTitle: '新增分组',
      inputName: '',
      inputDesc: '',
      editingGroupId: '',
    });
  },

  /**
   * 编辑分组
   */
  onEditGroup(e) {
    const { index } = e.currentTarget.dataset;
    const group = this.data.groups[index];
    this.setData({
      dialogVisible: true,
      dialogTitle: '编辑分组',
      inputName: group.name,
      inputDesc: group.description || '',
      editingGroupId: group._id,
    });
  },

  /**
   * 删除分组
   */
  onDeleteGroup(e) {
    const { index } = e.currentTarget.dataset;
    const group = this.data.groups[index];
    this.setData({
      deleteDialogVisible: true,
      deleteTargetId: group._id,
      deleteTargetName: group.name,
    });
  },

  /**
   * 跳转分组详情
   */
  onGoToDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/group/detail/index?groupId=${id}` });
  },

  /**
   * 输入变化
   */
  onNameChange(e) {
    this.setData({ inputName: e.detail.value });
  },

  onDescChange(e) {
    this.setData({ inputDesc: e.detail.value });
  },

  /**
   * 确认新增/编辑
   */
  async onDialogConfirm() {
    const { inputName, inputDesc, editingGroupId } = this.data;
    const name = inputName.trim();

    if (!name) {
      wx.showToast({ title: '名称不能为空', icon: 'none' });
      return;
    }

    try {
      if (editingGroupId) {
        // 编辑
        const res = await wx.cloud.callFunction({
          name: 'manageGroup',
          data: {
            action: 'update',
            groupId: editingGroupId,
            name,
            description: inputDesc.trim(),
          },
        });

        if (res.result.code !== 0) {
          wx.showToast({ title: res.result.msg || '更新失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '更新成功', icon: 'success' });
        // 同步 homeTabs：改名
        this.syncStoreTabs();
      } else {
        // 新增
        const res = await wx.cloud.callFunction({
          name: 'manageGroup',
          data: {
            action: 'create',
            name,
            description: inputDesc.trim(),
          },
        });

        if (res.result.code !== 0) {
          wx.showToast({ title: res.result.msg || '创建失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '创建成功', icon: 'success' });
      }

      this.setData({ dialogVisible: false });
      this.loadGroups();
    } catch (error) {
      console.error('操作分组失败:', error);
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
        name: 'manageGroup',
        data: { action: 'delete', groupId: deleteTargetId },
      });

      if (res.result.code !== 0) {
        wx.showToast({ title: res.result.msg || '删除失败', icon: 'none' });
        return;
      }

      wx.showToast({ title: '删除成功', icon: 'success' });
      this.setData({ deleteDialogVisible: false });
      this.loadGroups();
      // 同步 homeTabs：移除已删除的分组
      this.syncStoreTabs();
    } catch (error) {
      console.error('删除分组失败:', error);
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  /**
   * 关闭删除弹窗
   */
  onDeleteDialogClose() {
    this.setData({ deleteDialogVisible: false });
  },

  /**
   * 同步 homeTabs：过滤已删除分组，刷新 name
   */
  syncStoreTabs() {
    if (!store.data.homeTabs || store.data.homeTabs.length <= 1) return
    const synced = syncGroupsWithTabs(store.data.homeTabs, this.data.groups)
    store.setHomeTabs(synced)
  },
});
