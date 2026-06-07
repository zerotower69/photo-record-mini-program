import { getTheme, setTheme } from '~/utils/theme';
import store from '~/store/index';

Component({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    isDarkMode: false,
    appName: '帧思忆',
    appVersion: '1.0.0',

    // 轮播图设置
    showCarousel: true,
    carouselAutoplay: true,
    carouselInterval: 3,
  },

  lifetimes: {
    attached() {
      this.syncTheme();
      this.syncSwiperSettings();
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
      this.syncSwiperSettings();
    },
  },

  methods: {
    syncTheme() {
      const theme = getTheme();
      this.setData({ isDarkMode: theme === 'dark' });
    },

    syncSwiperSettings() {
      const s = store.data.swiperSettings;
      this.setData({
        showCarousel: s.showCarousel,
        carouselAutoplay: s.autoplay,
        carouselInterval: Math.round(s.interval / 100) / 10, // ms → s，保留1位小数
      });
    },

    onThemeSwitch(e) {
      const isDark = e.detail.value;
      const theme = isDark ? 'dark' : 'light';
      setTheme(theme);
      this.setData({ isDarkMode: isDark });
      this.triggerEvent('themechange', { theme, isDark });
    },

    /** 多图轮播开关 */
    onShowCarouselChange(e) {
      const showCarousel = e.detail.value;
      store.setSwiperSettings({ showCarousel });
      // 关闭轮播后回到表单时文案同步
      this.syncSwiperSettings();
    },

    /** 自动播放开关 */
    onCarouselAutoplayChange(e) {
      const autoplay = e.detail.value;
      store.setSwiperSettings({ autoplay });
      this.setData({ carouselAutoplay: autoplay });
    },

    /** 间隔时长变更（输入值为秒） */
    onCarouselIntervalChange(e) {
      const seconds = parseFloat(e.detail.value);
      if (isNaN(seconds) || seconds < 0.5) return;
      const interval = Math.round(seconds * 1000); // s → ms
      store.setSwiperSettings({ interval });
      this.setData({ carouselInterval: seconds });
    },
  },
});
