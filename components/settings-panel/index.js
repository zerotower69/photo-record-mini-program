import { getTheme, setTheme } from '~/utils/theme';

Component({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    isDarkMode: false,
    appName: '帧思忆',
    appVersion: '1.0.0',
  },

  lifetimes: {
    attached() {
      this.syncTheme();
      const app = getApp();
      if (app && app.globalData) {
        this.setData({
          appName: app.globalData.appName || '帧思忆',
          appVersion: app.globalData.appVersion || '1.0.0',
        });
      }
    },
  },

  pageLifetimes: {
    show() {
      this.syncTheme();
    },
  },

  methods: {
    syncTheme() {
      const theme = getTheme();
      this.setData({ isDarkMode: theme === 'dark' });
    },

    onThemeSwitch(e) {
      const isDark = e.detail.value;
      const theme = isDark ? 'dark' : 'light';
      setTheme(theme);
      this.setData({ isDarkMode: isDark });
      this.triggerEvent('themechange', { theme, isDark });
    },
  },
});
