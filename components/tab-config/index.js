import store from '../../store/index'

const LONG_PRESS_MS = 500
const MOVE_THRESHOLD = 10

function ensureKeys(tabs) {
  return tabs.map((t) => ({
    ...t,
    key: t.type === 'all' ? 'all' : `group-${t.groupId}`,
  }))
}

Component({
  options: { styleIsolation: 'shared' },

  data: {
    homeTabs: ensureKeys([{ type: 'all' }]),
    dragIndex: -1,
    dragStyle: '',
    showAddPopup: false,
    groups: [],
    availableGroups: [],
  },

  lifetimes: {
    attached() {
      store.bind(this)
      this.syncFromStore()
      this.loadGroups()
    },
    detached() {
      store.unbind(this)
    },
  },

  pageLifetimes: {
    show() {
      this.syncFromStore()
      this.loadGroups()
    },
  },

  methods: {
    syncFromStore() {
      if (store.data.homeTabs && store.data.homeTabs.length > 0) {
        this.setData({ homeTabs: ensureKeys(store.data.homeTabs) })
      }
    },

    async loadGroups() {
      try {
        const db = wx.cloud.database()
        const result = await db.collection('groups')
          .orderBy('createTime', 'desc')
          .get()
        this.setData({ groups: result.data || [] })
        this.refreshAvailableGroups()
      } catch (err) {
        console.error('加载分组失败:', err)
      }
    },

    refreshAvailableGroups() {
      const { homeTabs, groups } = this.data
      const usedIds = new Set(
        homeTabs.filter((t) => t.type === 'group').map((t) => t.groupId),
      )
      const available = groups.filter((g) => !usedIds.has(g._id))
      this.setData({ availableGroups: available })
    },

    // ---- 拖拽 ----

    onTouchStart(e) {
      const { index } = e.currentTarget.dataset
      if (this.data.homeTabs[index].type === 'all') return

      const touch = e.touches[0]
      this._touchStartY = touch.clientY
      this._touchStartTime = Date.now()
      this._touchIndex = index
      this._dragging = false

      clearTimeout(this._longPressTimer)
      this._longPressTimer = setTimeout(() => {
        this.enterDragMode(index, touch.clientY)
      }, LONG_PRESS_MS)
    },

    enterDragMode(index, startY) {
      this._dragging = true
      this._dragStartY = startY
      this._dragIndex = index
      wx.vibrateShort({ type: 'medium' })
      this.setData({ dragIndex: index, dragStyle: this.buildDragStyle(0) })
    },

    onTouchMove(e) {
      if (!this._dragging) {
        const dy = Math.abs(e.touches[0].clientY - this._touchStartY)
        if (dy > MOVE_THRESHOLD) clearTimeout(this._longPressTimer)
        return
      }

      const touch = e.touches[0]
      const dy = touch.clientY - this._dragStartY
      this.setData({ dragStyle: this.buildDragStyle(dy) })
      this.checkSwap(touch.clientY)
    },

    onTouchEnd() {
      clearTimeout(this._longPressTimer)
      if (!this._dragging) return
      this._dragging = false

      this.setData({ dragStyle: this.buildDragStyle(0) + 'transition: transform 0.2s ease;' })

      setTimeout(() => {
        this.setData({ dragIndex: -1, dragStyle: '' })
        store.setHomeTabs(this.data.homeTabs.map((t) => {
          const { key, ...rest } = t
          return rest
        }))
      }, 200)
    },

    buildDragStyle(dy) {
      return `transform: translateY(${dy}px) scale(1.05); z-index: 10; box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.15);`
    },

    checkSwap(clientY) {
      const { homeTabs, dragIndex } = this.data
      const ITEM_HEIGHT = 44
      const draggedTop = (dragIndex - 1) * ITEM_HEIGHT + (clientY - this._dragStartY)
      const newIndex = Math.max(1, Math.min(homeTabs.length - 1, Math.round(draggedTop / ITEM_HEIGHT) + 1))

      if (newIndex !== dragIndex) {
        const newTabs = [...homeTabs]
        const [moved] = newTabs.splice(dragIndex, 1)
        newTabs.splice(newIndex, 0, moved)
        this._dragStartY = clientY
        this._dragIndex = newIndex
        this.setData({ homeTabs: newTabs, dragIndex: newIndex })
      }
    },

    // ---- 删除 ----

    onRemove(e) {
      const { index } = e.currentTarget.dataset
      const homeTabs = [...this.data.homeTabs]
      homeTabs.splice(index, 1)
      this.setData({ homeTabs })
      this.refreshAvailableGroups()
      store.setHomeTabs(homeTabs.map((t) => { const { key, ...r } = t; return r }))
    },

    // ---- 添加分组 ----

    onOpenAddPopup() {
      this.refreshAvailableGroups()
      this.setData({ showAddPopup: true })
    },

    onAddPopupChange(e) {
      this.setData({ showAddPopup: e.detail.visible })
    },

    onSelectGroup(e) {
      const { id } = e.currentTarget.dataset
      const group = this.data.availableGroups.find((g) => g._id === id)
      if (!group) return
      const homeTabs = [...this.data.homeTabs, {
        type: 'group',
        groupId: group._id,
        name: group.name,
        key: `group-${group._id}`,
      }]
      this.setData({ homeTabs, showAddPopup: false })
      this.refreshAvailableGroups()
      store.setHomeTabs(homeTabs.map((t) => { const { key, ...r } = t; return r }))
    },
  },
})
