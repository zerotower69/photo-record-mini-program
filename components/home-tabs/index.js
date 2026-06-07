import store from '../../store/index'

Component({
  options: { styleIsolation: 'shared' },

  properties: {
    tabs: {
      type: Array,
      value: [{ type: 'all', _key: 'all' }],
      observer(val) {
        if (!val) return
        // 注入 _key 给 wx:for 使用
        const withKey = val.map((t) => ({
          ...t,
          _key: t.type === 'all' ? 'all' : `group-${t.groupId}`,
        }))
        this.setData({ _tabs: withKey })
      },
    },
    activeIndex: {
      type: Number,
      value: 0,
    },
  },

  data: {
    _tabs: [{ type: 'all', _key: 'all' }],
  },

  lifetimes: {
    attached() {
      store.bind(this)
      // 初始化 _tabs
      if (this.properties.tabs) {
        this.setData({
          _tabs: this.properties.tabs.map((t) => ({
            ...t,
            _key: t.type === 'all' ? 'all' : `group-${t.groupId}`,
          })),
        })
      }
    },
    detached() {
      store.unbind(this)
    },
  },

  methods: {
    onTabTap(e) {
      const idx = e.currentTarget.dataset.index
      const tab = this.data._tabs[idx]
      if (!tab) return
      this.triggerEvent('change', {
        index: idx,
        tab: tab,
        groupId: tab.type === 'group' ? tab.groupId : '',
      })
    },
  },
})
