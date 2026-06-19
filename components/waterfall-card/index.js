// ========================================
// waterfall-card - 瀑布流卡片组件
// 单图直接显示 / 多图 swiper 轮播 / 骨架屏
// ========================================

Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** 图片集数据 */
    collection: {
      type: Object,
      value: {},
    },
    /** 列宽（rpx），由父组件传入 */
    columnWidth: {
      type: Number,
      value: 340,
    },
    /** 是否显示骨架屏 */
    loading: {
      type: Boolean,
      value: false,
    },
    /** 骨架屏占位高度（rpx），随机变化 */
    skeletonHeight: {
      type: Number,
      value: 360,
    },
    /** 是否显示多图走马灯（false 时多图也显示静图） */
    showCarousel: {
      type: Boolean,
      value: true,
    },
    /** 走马灯是否自动播放 */
    carouselAutoplay: {
      type: Boolean,
      value: true,
    },
    /** 自动播放间隔（毫秒） */
    carouselInterval: {
      type: Number,
      value: 3000,
    },
  },

  data: {
    images: [],
    displayImages: [],
    imageHeight: 0,
    displayTags: [],
    tagOverflow: 0,
    groupName: '',
    swiperCurrent: 0,
  },

  observers: {
    'collection, columnWidth'(collection, columnWidth) {
      if (!collection || !collection.images) return;

      const images = collection.images || [];
      const displayImages = images.slice(0, 9); // 最多显示 9 张

      // 避免 tempFileURL 更新触发的无意义重渲染
      // 比较 fileID 列表，若完全相同则跳过 setData
      const newFileIDs = displayImages.map((img) => img.fileID).join(',');
      if (newFileIDs === this._prevFileIDs && this._prevFileIDs !== undefined) {
        // 仅静默更新 images 引用，不触发渲染
        this.data.images = images;
        this.data.displayImages = displayImages;
        return;
      }
      this._prevFileIDs = newFileIDs;

      // 计算图片显示高度
      // 使用第一张图片的宽高比计算，columnWidth / width * height
      let imageHeight = 360; // 默认高度
      if (images.length > 0 && images[0].width && images[0].height) {
        const { width, height } = images[0];
        imageHeight = Math.round((columnWidth / width) * height);
      }

      // 标签处理：最多显示 3 个
      const tagNames = collection.tagNames || [];
      const displayTags = tagNames.slice(0, 3);
      const tagOverflow = tagNames.length > 3 ? tagNames.length - 3 : 0;

      // 分组名
      const groupName = collection.groupName || '';

      this.setData({
        images,
        displayImages,
        imageHeight,
        displayTags,
        tagOverflow,
        groupName,
      });
    },
  },

  methods: {
    /** 点击卡片跳转图片集详情页 */
    onCardTap() {
      const { collection } = this.data;
      if (!collection || !collection._id) return;

      wx.navigateTo({
        url: `/pages/collection/index?id=${collection._id}`,
      });
    },

    /** 点击图片区域 — 预览大图（阻止冒泡，不触发卡片跳转） */
    onImageTap() {
      const { images, swiperCurrent } = this.data;
      if (!images || images.length === 0) return;

      const urls = images.map((img) => img.tempFileURL || img.fileID).filter(Boolean);
      if (urls.length === 0) return;

      // 阻止预览关闭后 onShow 刷新数据
      const pages = getCurrentPages();
      const page = pages[pages.length - 1];
      if (page) page._skipRefresh = true;

      wx.previewImage({
        urls,
        current: urls[swiperCurrent] || urls[0],
      });
    },

    /** 记录 swiper 当前页 */
    onSwiperChange(e) {
      this.setData({ swiperCurrent: e.detail.current });
    },
  },
});