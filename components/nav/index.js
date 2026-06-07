Component({
  options: {
    styleIsolation: 'shared',
  },
  properties: {
    navType: {
      type: String,
      value: 'title',
    },
    titleText: String,
  },
  data: {
    visible: false,
    appName: '',
    statusHeight: 0,
  },
  lifetimes: {
    ready() {
      const app = getApp();
      const statusHeight = wx.getWindowInfo().statusBarHeight;
      this.setData({
        statusHeight,
        appName: (app && app.globalData && app.globalData.appName) || '帧思忆',
      });
    },
  },
  methods: {
    openDrawer() {
      this.setData({ visible: true });
    },

    onPopupChange(e) {
      if (!e.detail.visible) {
        this.setData({ visible: false });
      }
    },

    onThemeChange(e) {
      wx.showToast({
        title: e.detail.isDark ? '已切换为深色模式' : '已切换为亮色模式',
        icon: 'none',
      });
    },
  },
});
