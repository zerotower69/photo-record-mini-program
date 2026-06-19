// ========================================
// pages/home - 首页瀑布流
// 双列瀑布流布局，分组 tabs + 标签筛选，下拉刷新，上拉加载
// ========================================

import { Waterfall } from '~/utils/waterfall'
import { getNavbarTotalHeight } from '~/utils/navbar'
import store from '~/store/index'
import { getDefaultTabs, syncGroupsWithTabs } from '~/utils/homeTabs'

// 常量
const PAGE_SIZE = 20
const INFO_BAR_ESTIMATE = 130
const SKELETON_COUNT = 4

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

    // 分组 tabs（一级过滤）
    homeTabs: [{ type: 'all' }],
    activeHomeTabIndex: 0,
    groupId: '',

    // 标签筛选（二级过滤）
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

    // 轮播图设置（来自 store）
    swiperSettings: {
      showCarousel: true,
      autoplay: true,
      interval: 3000,
    },
  },

  onLoad() {
    const navbarHeight = getNavbarTotalHeight()
    const scrollHeight = this.calcScrollHeight(navbarHeight)
    this.setData({ navbarHeight, scrollHeight })
    this.initWaterfall()
    this.initSkeleton()
    this.initTabs()
    this.loadData()
    this.loadTags()

    // 绑定 store 以同步首页 tabs + 轮播设置
    store.bind(this)
    this.syncSwiperSettings()
  },

  onShow() {
    // 从其他页面返回时同步 tabs、轮播设置并刷新数据
    if (store.data.homeTabs) {
      this.setData({ homeTabs: store.data.homeTabs })
    }
    this.syncSwiperSettings()

    // previewImage 关闭也会触发 onShow，跳过刷新
    if (this._skipRefresh) {
      this._skipRefresh = false
      return
    }

    // 非首次进入时刷新
    if (this._loaded) {
      this.setData({ pageNum: 1, leftItems: [], rightItems: [], loading: true })
      this.waterfall && this.waterfall.reset()
      this.loadData()
    }
    this._loaded = true
  },

  onUnload() {
    store.unbind(this)
  },

  /**
   * 从 store 同步轮播设置到页面 data
   */
  syncSwiperSettings() {
    const s = store.data.swiperSettings
    if (s) {
      this.setData({ swiperSettings: s })
    }
  },

  /**
   * 初始化 tabs：首次使用取默认分组，否则从 store 读取
   */
  async initTabs() {
    // 先从 store 加载
    if (store.data.homeTabs && store.data.homeTabs.length > 0 && store.data.homeTabsConfigured) {
      this.setData({
        homeTabs: store.data.homeTabs,
        activeHomeTabIndex: store.data.activeHomeTabIndex || 0,
      })
      return
    }

    // 未配置 → 加载分组列表 → 取默认
    try {
      const db = wx.cloud.database()
      const result = await db.collection('groups')
        .orderBy('createTime', 'asc')
        .get()
      const groups = result.data || []
      const defaultTabs = getDefaultTabs(groups)

      // 写入 store
      store.data.homeTabs = defaultTabs
      store.data.homeTabsConfigured = false
      store.commit()

      this.setData({
        homeTabs: defaultTabs,
        activeHomeTabIndex: 0,
      })
    } catch (err) {
      console.error('初始化 tabs 失败:', err)
    }
  },

  /**
   * Tab 切换
   */
  onTabChange(e) {
    const { index, groupId } = e.detail

    store.setActiveTab(index)

    this.setData({
      activeHomeTabIndex: index,
      groupId: groupId || '',
      loading: true,
      pageNum: 1,
      leftItems: [],
      rightItems: [],
    })
    this.waterfall.reset()
    this.loadData()
  },

  /**
   * 计算 scroll-view 高度（px）
   */
  calcScrollHeight(navbarHeight) {
    const systemInfo = wx.getWindowInfo()
    const windowHeight = systemInfo.windowHeight
    const tabBarHeight = 56
    const tabsHeight = 44  // home-tabs 高度
    const toolbarHeight = 44
    return windowHeight - navbarHeight - tabBarHeight - tabsHeight - toolbarHeight
  },

  initWaterfall() {
    const totalWidthRpx = 750
    const paddingRpx = 24 * 2
    const gapRpx = 16
    const availableRpx = totalWidthRpx - paddingRpx - gapRpx
    const columnWidthRpx = Math.floor(availableRpx / 2)
    this.waterfall = new Waterfall(columnWidthRpx)
    this.setData({ columnWidth: columnWidthRpx })
  },

  initSkeleton() {
    const heights = this.generateSkeletonHeights()
    this.setData({
      skeletonLeft: [heights[0], heights[2]],
      skeletonRight: [heights[1], heights[3]],
    })
  },

  async convertFileIDsToTempURLs(list) {
    if (!list || list.length === 0) return list

    const fileIDs = []
    list.forEach((item) => {
      (item.images || []).forEach((img) => {
        if (img.fileID && img.fileID.startsWith('cloud://')) {
          fileIDs.push(img.fileID)
        }
      })
    })

    if (fileIDs.length === 0) return list

    try {
      const res = await wx.cloud.getTempFileURL({ fileList: fileIDs })
      const fileMap = {}
      ;(res.fileList || []).forEach((file) => {
        if (file.tempFileURL) {
          fileMap[file.fileID] = file.tempFileURL
        }
      })

      return list.map((item) => ({
        ...item,
        images: (item.images || []).map((img) => ({
          ...img,
          tempFileURL: fileMap[img.fileID] || '',
        })),
      }))
    } catch (err) {
      console.error('转换临时 URL 失败:', err)
      return list
    }
  },

  async loadData() {
    const { pageNum, tagId, groupId } = this.data

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollections',
        data: {
          pageSize: PAGE_SIZE,
          pageNum,
          tagId: tagId || undefined,
          groupId: groupId || undefined,
        },
      })

      const { list, hasMore } = res.result.data
      const convertedList = await this.convertFileIDsToTempURLs(list)
      const { leftItems, rightItems } = this.distributeItems(convertedList)

      this.setData({
        leftItems,
        rightItems,
        hasMore,
        loading: false,
        refreshing: false,
      })
    } catch (error) {
      console.error('加载数据失败:', error)
      this.setData({ loading: false, refreshing: false })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    }
  },

  async loadMore() {
    const { hasMore, loadingMore, pageNum } = this.data
    if (!hasMore || loadingMore) return

    this.setData({ loadingMore: true })
    const nextPage = pageNum + 1
    this.setData({ pageNum: nextPage })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getCollections',
        data: {
          pageSize: PAGE_SIZE,
          pageNum: nextPage,
          tagId: this.data.tagId || undefined,
          groupId: this.data.groupId || undefined,
        },
      })

      const { list, hasMore } = res.result.data
      const convertedList = await this.convertFileIDsToTempURLs(list)
      const { leftItems, rightItems } = this.distributeItems(convertedList, true)

      this.setData({ leftItems, rightItems, hasMore, loadingMore: false })
    } catch (error) {
      console.error('加载更多失败:', error)
      this.setData({ loadingMore: false, pageNum })
    }
  },

  distributeItems(newItems, append = false) {
    const leftItems = append ? [...this.data.leftItems] : []
    const rightItems = append ? [...this.data.rightItems] : []

    if (!append) this.waterfall.reset()

    newItems.forEach((item) => {
      const estimatedHeight = this.estimateCardHeight(item)
      const { column } = this.waterfall.add(estimatedHeight)
      if (column === 0) leftItems.push(item)
      else rightItems.push(item)
    })

    return { leftItems, rightItems }
  },

  estimateCardHeight(collection) {
    const { columnWidth } = this.data
    const images = collection.images || []
    if (images.length > 0 && images[0].width && images[0].height) {
      const { width, height } = images[0]
      return Math.round((columnWidth / width) * height) + INFO_BAR_ESTIMATE
    }
    return 360 + INFO_BAR_ESTIMATE
  },

  onRefresh() {
    this.setData({ refreshing: true, pageNum: 1 })
    this.loadData()
  },

  onLoadMore() {
    this.loadMore()
  },

  async loadTags() {
    try {
      const db = wx.cloud.database()
      const res = await db.collection('tags').get()
      this.setData({ tags: res.data })
    } catch (error) {
      console.error('加载标签失败:', error)
    }
  },

  onTagFilterTap() {
    if (this.data.tags.length === 0) this.loadTags()
    this.setData({ showTagPopup: true })
  },

  onTagPopupChange(e) {
    this.setData({ showTagPopup: e.detail.visible })
  },

  onSelectTag(e) {
    const { id, name } = e.currentTarget.dataset
    this.setData({
      tagId: id || '',
      tagName: name || '',
      showTagPopup: false,
      loading: true,
      pageNum: 1,
      leftItems: [],
      rightItems: [],
    })
    this.waterfall.reset()
    this.loadData()
  },

  onClearTag() {
    this.setData({
      tagId: '',
      tagName: '',
      loading: true,
      pageNum: 1,
      leftItems: [],
      rightItems: [],
    })
    this.waterfall.reset()
    this.loadData()
  },

  generateSkeletonHeights() {
    const heights = []
    for (let i = 0; i < SKELETON_COUNT; i++) {
      heights.push(280 + Math.floor(Math.random() * 140))
    }
    return heights
  },
})
