import { getTheme } from '~/utils/theme';

Component({
  data: {
    value: '',
    _theme: 'light',
    list: [
      { icon: 'home', value: 'home', label: '首页' },
      { icon: 'book', value: 'stories', label: '故事集' },
      { icon: 'user', value: 'my', label: '我的' },
    ],
  },

  lifetimes: {
    ready() {
      // 注册到全局，供 theme 切换时直接更新
      const app = getApp();
      if (app) {
        app.globalData._tabBar = this;
      }

      const pages = getCurrentPages();
      const curPage = pages[pages.length - 1];
      if (curPage) {
        const nameRe = /pages\/(\w+)\/index/.exec(curPage.route);
        if (nameRe && nameRe[1]) {
          this.setData({ value: nameRe[1] });
        }
      }

      // 读取当前主题
      const theme = getTheme();
      this.setData({ _theme: theme });
    },
  },

  pageLifetimes: {
    show() {
      // 页面切换时同步主题
      const theme = getTheme();
      this.setData({ _theme: theme });
    },
  },

  methods: {
    handleChange(e) {
      const { value } = e.detail;
      wx.switchTab({ url: `/pages/${value}/index` });
    },
  },
});
