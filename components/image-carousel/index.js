// ========================================
// image-carousel - 全宽图片走马灯组件
// 单图静默展示 / 多图 swiper 轮播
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

  data: {},
});