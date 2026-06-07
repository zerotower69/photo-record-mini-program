// ========================================
// utils/create - Westore 兼容 Page/Component 封装
// 自动注入 store，onShow 时同步 store 数据
// ========================================

import store from '../store/index'

const STORE_KEYS = ['homeTabs', 'homeTabsConfigured', 'activeHomeTabIndex']

/**
 * 创建页面（注入 store）
 * @param {object} storeInstance - store 实例
 * @param {object} option - Page 配置
 */
export function createPage(option) {
  const { onLoad, onShow, onUnload, data: pageData, ...rest } = option

  return Page({
    data: {
      ...pageData,
      homeTabs: store.data.homeTabs,
      homeTabsConfigured: store.data.homeTabsConfigured,
      activeHomeTabIndex: store.data.activeHomeTabIndex || 0,
    },
    ...rest,

    onLoad(...args) {
      this._storeBound = true
      store.bind(this)
      if (onLoad) onLoad.apply(this, args)
    },

    onShow() {
      // 每次显示时从 store 同步（处理跨页面修改）
      if (this._storeBound) {
        const patch = {}
        STORE_KEYS.forEach((key) => {
          if (store.data[key] !== undefined && this.data[key] !== store.data[key]) {
            patch[key] = JSON.parse(JSON.stringify(store.data[key]))
          }
        })
        if (Object.keys(patch).length) this.setData(patch)
      }
      if (onShow) onShow.apply(this)
    },

    onUnload() {
      store.unbind(this)
      if (onUnload) onUnload.apply(this)
    },
  })
}

/**
 * 创建组件（注入 store）
 * @param {object} option - Component 配置
 */
export function createComponent(option) {
  const origAttached = option.lifetimes?.attached
  const origDetached = option.lifetimes?.detached
  const origShow = option.pageLifetimes?.show

  if (!option.lifetimes) option.lifetimes = {}
  if (!option.pageLifetimes) option.pageLifetimes = {}

  option.lifetimes.attached = function () {
    this._storeBound = true
    store.bind(this)
    if (origAttached) origAttached.call(this)
  }

  option.lifetimes.detached = function () {
    store.unbind(this)
    if (origDetached) origDetached.call(this)
  }

  option.pageLifetimes.show = function () {
    if (this._storeBound) {
      const patch = {}
      STORE_KEYS.forEach((key) => {
        if (store.data[key] !== undefined && this.data[key] !== store.data[key]) {
          patch[key] = JSON.parse(JSON.stringify(store.data[key]))
        }
      })
      if (Object.keys(patch).length) this.setData(patch)
    }
    if (origShow) origShow.call(this)
  }

  return Component(option)
}
