Page({
  data: {
    theme: 'light',
  },
  onLoad() {
    const app = getApp();
    this.setData({ theme: app.globalData.theme || 'light' });
  },
});