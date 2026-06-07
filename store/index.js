// ========================================
// 全局 Store - 跨页面状态同步
// 管理 homeTabs 状态，Storage 持久化
// ========================================

const STORAGE_KEY = 'gb-home-tabs'

// 核心状态（延迟初始化，避免模块 import 时调用 wx API）
let _state = null

function getState() {
  if (_state) return _state
  _state = loadFromStorage() || {
    homeTabs: [{ type: 'all' }],
    homeTabsConfigured: false,
  }
  return _state
}

function loadFromStorage() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY)
    if (raw && raw.homeTabs) return raw
  } catch (e) { /* ignore */ }
  return null
}

function persist() {
  const s = getState()
  try {
    wx.setStorageSync(STORAGE_KEY, {
      homeTabs: s.homeTabs,
      homeTabsConfigured: s.homeTabsConfigured,
    })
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
  },

  unbind(view) {
    const idx = views.indexOf(view)
    if (idx >= 0) views.splice(idx, 1)
  },

  commit() {
    const s = getState()
    persist()
    views.forEach((view) => {
      if (view.data.homeTabs !== s.homeTabs) {
        view.setData({ homeTabs: s.homeTabs })
      }
    })
  },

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
}
