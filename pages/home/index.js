// ========================================
// pages/home - 首页瀑布流
// 双列瀑布流布局，下拉刷新，上拉加载，标签筛选
// ========================================

import { Waterfall } from '~/utils/waterfall';
import { getNavbarTotalHeight } from '~/utils/navbar';

// 常量
const PAGE_SIZE = 20;
const INFO_BAR_ESTIMATE = 130; // info bar 估计高度（rpx）
const SKELETON_COUNT = 4; // 骨架屏数量

Page({
  data: {
    // 瀑布流
    leftItems: [],
    rightItems: [],
    columnWidth: 340,

    // 加载状态
    loading: true,
    refreshing: false,
    loadingMore: false,
    hasMore: true,
    pageNum: 1,

    // 筛选
    tagId: '',
    tagName: '',
    tags: [],
    showTagPopup: false,

    // 导航
    navbarHeight: 0,
    scrollHeight: 0,

    // 骨架屏
    skeletonLeft: [],
    skeletonRight: [],
  },

  onLoad() {
    const navbarHeight = getNavbarTotalHeight();
    const scrollHeight = this.calcScrollHeight(navbarHeight);
    this.setData({ navbarHeight, scrollHeight });
    this.initWaterfall();
    this.initSkeleton();
    this.loadData();
    this.loadTags();
  },

  /**
   * 计算 scroll-view 高度（px）
   */
  calcScrollHeight(navbarHeight) {
    const systemInfo = wx.getWindowInfo();
    const windowHeight = systemInfo.windowHeight;
    const tabBarHeight = 56; // tab bar 高度约 112rpx = 56px (iPhone 6)
    const toolbarHeight = 44; // 工具栏高度约 80rpx = 40px
    return windowHeight - navbarHeight - tabBarHeight - toolbarHeight;
  },

  /**
   * 初始化瀑布流参数
   */
  initWaterfall() {
    // 屏幕宽度 750rpx，减去左右 padding(24rpx*2) 和列间距(16rpx)
    const totalWidthRpx = 750;
    const paddingRpx = 24 * 2; // 48rpx
    const gapRpx = 16;
    const availableRpx = totalWidthRpx - paddingRpx - gapRpx;
    const columnWidthRpx = Math.floor(availableRpx / 2);

    this.waterfall = new Waterfall(columnWidthRpx);
    this.setData({ columnWidth: columnWidthRpx });
  },

  /**
   * 初始化骨架屏占位
   */
  initSkeleton() {
    const heights = this.generateSkeletonHeights();
    const skeletonLeft = [heights[0], heights[2]];
    const skeletonRight = [heights[1], heights[3]];
    this.setData({ skeletonLeft, skeletonRight });
  },

  /**
   * 将 cloud:// 文件 ID 批量转换为临时 HTTPS URL
   * @param {Array} list - 图片集列表
   * @returns {Array} 转换后的列表，每个 image 对象附加 tempFileURL 字段
   */
  async convertFileIDsToTempURLs(list) {
    if (!list || list.length === 0) return list;

    // 收集所有 cloud:// 开头的 fileID
    const fileIDs = [];
    list.forEach((item) => {
      (item.images || []).forEach((img) => {
        if (img.fileID && img.fileID.startsWith('cloud://')) {
          fileIDs.push(img.fileID);
        }
      });
    });

    if (fileIDs.length === 0) return list;

    try {
      const res = await wx.cloud.getTempFileURL({ fileList: fileIDs });
      // 建立 fileID -> tempFileURL 映射
      const fileMap = {};
      (res.fileList || []).forEach((file) => {
        if (file.tempFileURL) {
          fileMap[file.fileID] = file.tempFileURL;
        } else {
          console.warn('获取临时 URL 失败:', file.fileID, file.errMsg);
        }
      });

      // 为每个 image 附加 tempFileURL
      return list.map((item) => ({
        ...item,
        images: (item.images || []).map((img) => ({
          ...img,
          tempFileURL: fileMap[img.fileID] || '',
        })),
      }));
    } catch (err) {
      console.error('转换临时 URL 失败:', err);
      return list;
    }
  },

  /**
   * 加载图片集数据
   */
  async loadData() {
    const { pageNum, tagId } = this.data;

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollections',
        data: {
          pageSize: PAGE_SIZE,
          pageNum,
          tagId: tagId || undefined,
        },
      });

      const { list, hasMore } = res.result.data;
      const convertedList = await this.convertFileIDsToTempURLs(list);
      const enrichedList = this.enrichWithTagNames(convertedList);
      const { leftItems, rightItems } = this.distributeItems(enrichedList);

      this.setData({
        leftItems,
        rightItems,
        hasMore,
        loading: false,
        refreshing: false,
      });
    } catch (error) {
      console.error('加载数据失败:', error);
      this.setData({
        loading: false,
        refreshing: false,
      });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 为集合数据添加标签名称
   */
  enrichWithTagNames(list) {
    const { tags } = this.data;
    if (!tags.length) return list;

    const tagMap = {};
    tags.forEach((tag) => {
      tagMap[tag._id] = tag.name;
    });

    return list.map((item) => {
      const tagNames = (item.tagIds || []).map((id) => tagMap[id] || id).filter(Boolean);
      return { ...item, tagNames };
    });
  },

  /**
   * 加载更多数据
   */
  async loadMore() {
    const { hasMore, loadingMore, pageNum } = this.data;
    if (!hasMore || loadingMore) return;

    this.setData({ loadingMore: true });

    const nextPage = pageNum + 1;
    this.setData({ pageNum: nextPage });

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollections',
        data: {
          pageSize: PAGE_SIZE,
          pageNum: nextPage,
          tagId: this.data.tagId || undefined,
        },
      });

      const { list, hasMore } = res.result.data;
      const convertedList = await this.convertFileIDsToTempURLs(list);
      const enrichedList = this.enrichWithTagNames(convertedList);
      const { leftItems, rightItems } = this.distributeItems(enrichedList, true);

      this.setData({
        leftItems,
        rightItems,
        hasMore,
        loadingMore: false,
      });
    } catch (error) {
      console.error('加载更多失败:', error);
      this.setData({
        loadingMore: false,
        pageNum,
      });
    }
  },

  /**
   * 使用瀑布流算法分配 items 到两列
   * @param {Array} newItems - 新数据
   * @param {boolean} append - 是否追加到现有数据
   */
  distributeItems(newItems, append = false) {
    const leftItems = append ? [...this.data.leftItems] : [];
    const rightItems = append ? [...this.data.rightItems] : [];

    if (!append) {
      this.waterfall.reset();
    }

    newItems.forEach((item) => {
      const estimatedHeight = this.estimateCardHeight(item);
      const { column } = this.waterfall.add(estimatedHeight);

      if (column === 0) {
        leftItems.push(item);
      } else {
        rightItems.push(item);
      }
    });

    return { leftItems, rightItems };
  },

  /**
   * 估算卡片高度（rpx）
   * 图片高度 + info bar 估计高度
   */
  estimateCardHeight(collection) {
    const { columnWidth } = this.data;
    const images = collection.images || [];

    if (images.length > 0 && images[0].width && images[0].height) {
      const { width, height } = images[0];
      return Math.round((columnWidth / width) * height) + INFO_BAR_ESTIMATE;
    }

    // 默认高度
    return 360 + INFO_BAR_ESTIMATE;
  },

  /**
   * 下拉刷新
   */
  onRefresh() {
    this.setData({
      refreshing: true,
      pageNum: 1,
    });
    this.loadData();
  },

  /**
   * 上拉加载更多
   */
  onLoadMore() {
    this.loadMore();
  },

  /**
   * 加载标签列表
   */
  async loadTags() {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('tags').get();
      this.setData({ tags: res.data });
    } catch (error) {
      console.error('加载标签失败:', error);
    }
  },

  /**
   * 点击标签筛选
   */
  onTagFilterTap() {
    if (this.data.tags.length === 0) {
      this.loadTags();
    }
    this.setData({ showTagPopup: true });
  },

  /**
   * 标签弹窗关闭
   */
  onTagPopupChange(e) {
    this.setData({ showTagPopup: e.detail.visible });
  },

  /**
   * 选择标签
   */
  onSelectTag(e) {
    const { id, name } = e.currentTarget.dataset;
    this.setData({
      tagId: id || '',
      tagName: name || '',
      showTagPopup: false,
      loading: true,
      pageNum: 1,
      leftItems: [],
      rightItems: [],
    });
    this.waterfall.reset();
    this.loadData();
  },

  /**
   * 清除标签筛选
   */
  onClearTag() {
    this.setData({
      tagId: '',
      tagName: '',
      loading: true,
      pageNum: 1,
      leftItems: [],
      rightItems: [],
    });
    this.waterfall.reset();
    this.loadData();
  },

  /**
   * 生成骨架屏占位高度（随机变化）
   */
  generateSkeletonHeights() {
    const heights = [];
    for (let i = 0; i < SKELETON_COUNT; i++) {
      // 随机高度 280-420rpx
      heights.push(280 + Math.floor(Math.random() * 140));
    }
    return heights;
  },
});