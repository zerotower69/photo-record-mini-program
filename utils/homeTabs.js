// ========================================
// utils/homeTabs - 首页 Tabs 默认值 & 同步逻辑
// ========================================

/**
 * 获取默认的 homeTabs
 * 取 groups 集合中 createTime 最早的 4 个分组
 * @param {Array} groups - 已加载的分组列表
 * @returns {Array} [{ type: 'all' }, { type: 'group', groupId, name }, ...]
 */
export function getDefaultTabs(groups) {
  if (!groups || groups.length === 0) {
    return [{ type: 'all' }]
  }

  const sorted = [...groups].sort((a, b) => {
    const ta = a.createTime || a._createTime || 0
    const tb = b.createTime || b._createTime || 0
    return ta - tb
  })

  const groupTabs = sorted.slice(0, 4).map((g) => ({
    type: 'group',
    groupId: g._id,
    name: g.name,
  }))

  return [{ type: 'all' }, ...groupTabs]
}

/**
 * 同步 tabs 与当前分组列表（删除不存在的分组，刷新 name）
 * @param {Array} tabs - 当前 tabs 配置
 * @param {Array} groups - 最新分组列表
 * @returns {Array} 清理后的 tabs
 */
export function syncGroupsWithTabs(tabs, groups) {
  const groupMap = {}
  groups.forEach((g) => {
    groupMap[g._id] = g
  })

  return tabs
    .filter((tab) => {
      // "全部" tab 始终保留
      if (tab.type === 'all') return true
      // 分组 tab：检查分组是否存在
      return !!groupMap[tab.groupId]
    })
    .map((tab) => {
      if (tab.type === 'group' && groupMap[tab.groupId]) {
        return { ...tab, name: groupMap[tab.groupId].name }
      }
      return tab
    })
}

/**
 * 检查是否已配置过 tabs
 * @returns {boolean}
 */
export function isConfigured() {
  try {
    const raw = wx.getStorageSync('gb-home-tabs')
    return !!(raw && raw.homeTabsConfigured)
  } catch (e) {
    return false
  }
}
