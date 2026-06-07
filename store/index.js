// ========================================
// 全局 Store - 跨页面状态同步
// 管理 homeTabs / swiperSettings 状态，Storage 持久化
// ========================================

const TABS_KEY = 'gb-home-tabs'
const SWIPER_KEY = 'gb-swiper-settings'

// 核心状态（延迟初始化，避免模块 import 时调用 wx API）
let _state = null

function getState() {
  if (_state) return _state
  _state = loadAll() || {
    homeTabs: [{ type: 'all' }],
    homeTabsConfigured: false,
    swiperSettings: {
      showCarousel: true,
      autoplay: true,
      interval: 3000,
    },
  }
  return _state
}

function loadAll() {
  try {
    const tabs = wx.getStorageSync(TABS_KEY)
    const swiper = wx.getStorageSync(SWIPER_KEY)
    if (!tabs && !swiper) return null
    return {
      homeTabs: (tabs && tabs.homeTabs) ? tabs.homeTabs : [{ type: 'all' }],
      homeTabsConfigured: (tabs && tabs.homeTabsConfigured) || false,
      swiperSettings: (swiper && typeof swiper === 'object')
        ? { showCarousel: swiper.showCarousel ?? true, autoplay: swiper.autoplay ?? true, interval: swiper.interval ?? 3000 }
        : { showCarousel: true, autoplay: true, interval: 3000 },
    }
  } catch (e) { /* ignore */ }
  return null
}

function persistTabs() {
  const s = getState()
  try {
    wx.setStorageSync(TABS_KEY, {
      homeTabs: s.homeTabs,
      homeTabsConfigured: s.homeTabsConfigured,
    })
  } catch (e) { /* ignore */ }
}

function persistSwiper() {
  const s = getState()
  try {
    wx.setStorageSync(SWIPER_KEY, s.swiperSettings)
  } catch (e) { /* ignore */ }
}

const views = []

export default {
  get data() {
    return getState()
  },

  bind(view) {
    if (views.indexOf(view) < 0) views.push(view)
    const s = getState()
    if (view.data.homeTabs !== s.homeTabs) {
      view.setData({ homeTabs: s.homeTabs })
    }
    if (view.data.swiperSettings !== s.swiperSettings) {
      view.setData({ swiperSettings: s.swiperSettings })
    }
  },

  unbind(view) {
    const idx = views.indexOf(view)
    if (idx >= 0) views.splice(idx, 1)
  },

  /** 持久化全部状态并同步 views */
  commit() {
    const s = getState()
    persistTabs()
    persistSwiper()
    views.forEach((view) => {
      if (view.data.homeTabs !== s.homeTabs) {
        view.setData({ homeTabs: s.homeTabs })
      }
      if (view.data.swiperSettings !== s.swiperSettings) {
        view.setData({ swiperSettings: s.swiperSettings })
      }
    })
  },

  // ---------- homeTabs ----------

  setHomeTabs(tabs) {
    const s = getState()
    s.homeTabs = tabs
    s.homeTabsConfigured = true
    this.commit()
  },

  setActiveTab(index) {
    getState().activeHomeTabIndex = index
    views.forEach((view) => {
      if (view.data.activeHomeTabIndex !== undefined) {
        view.setData({ activeHomeTabIndex: index })
      }
    })
  },

  // ---------- swiperSettings ----------

  setSwiperSettings(partial) {
    const s = getState()
    s.swiperSettings = { ...s.swiperSettings, ...partial }
    this.commit()
  },
}
