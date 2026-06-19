// ========================================
// image-carousel - 全宽图片走马灯组件
// 单图静默展示 / 多图 swiper 轮播
// tap → 预览大图
// ========================================

Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** 图片数组 [{ fileID, tempFileURL?, width, height }] */
    images: {
      type: Array,
      value: [],
    },
    /** 是否自动播放 */
    autoplay: {
      type: Boolean,
      value: true,
    },
    /** 自动播放间隔（ms） */
    interval: {
      type: Number,
      value: 3000,
    },
  },

  data: {
    current: 0,
  },

  methods: {
    /** 点击图片 — 预览大图 */
    onImageTap() {
      const { images, current } = this.data;
      if (!images || images.length === 0) return;

      const urls = images.map((img) => img.tempFileURL || img.fileID).filter(Boolean);
      if (urls.length === 0) return;

      // 阻止预览关闭后 onShow 刷新数据
      const pages = getCurrentPages();
      const page = pages[pages.length - 1];
      if (page) page._skipRefresh = true;

      wx.previewImage({
        urls,
        current: urls[current] || urls[0],
      });
    },

    /** 记录 swiper 当前页 */
    onSwiperChange(e) {
      this.setData({ current: e.detail.current });
    },
  },
});