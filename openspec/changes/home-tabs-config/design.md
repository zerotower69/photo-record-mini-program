## Context

当前首页使用标签筛选按钮 + 底部弹窗做筛选，但用户频繁使用的分组筛选需要进入分组管理页。需要让用户在首页直接切换分组视角，并能自定义 tabs。

现有技术栈：微信云开发 + TDesign Miniprogram + LESS/CSS 变量体系。需要引入 Westore 做全局状态同步。

## Goals / Non-Goals

**Goals:**
- 首页顶部横向可滚动的分组 tabs，点击切换分组筛选
- "全部" tab 固定第一位，不可移除
- 设置页配置区，长按拖拽排序（iOS 风格反馈），删除/添加分组
- 通过 Westore store 跨页面自动同步配置
- 删除分组时自动清理 tabs 引用，改名时同步 name
- 首次使用默认取创建时间最早的 4 个分组
- 拖拽使用原生 touch 事件，不引入额外拖拽库

**Non-Goals:**
- 不实现分组 tabs 的轮播或动画切换
- 不在首页 tabs 上直接支持编辑操作（编辑集中在设置页）
- 不支持分组 tabs 的折叠/展开

## Decisions

### 1. 状态管理方案：Westore

**选择**: 引入 Westore（dntzhang/腾讯出品，核心 ~1KB），用 `create(store, option)` 创建页面，`create(option)` 创建组件。

**原因**:
- 极轻量，不增加包体积负担
- JSON Diff + 差量 setData，性能优于手动 setData
- 所有实例共享一个 store，自动同步，无需手写事件总线
- API 仅 6 个函数，学习成本极低

**替代方案**:
- 手写 EventEmitter → 代码量大，边界情况多
- TDesign 的 store 方案 → 依赖版本锁定，可能冲突
- MobX/Redux → 太重，小程序不支持

### 2. 拖拽实现：原生 touch 事件

**选择**: 在 `components/tab-config/` 内用 `touchstart`/`touchmove`/`touchend` 手写拖拽。

**原因**:
- TDesign 小程序版无 drag 组件
- 不引入第三方拖拽库
- 拖拽场景简单（垂直列表），代码量可控（~100 行）

**交互细节**:
- 长按 500ms 触发拖拽模式（`wx.vibrateShort()` 振动反馈）
- 拖拽中：`translateY` + `z-index: 10` + `scale(1.05)` + `box-shadow`
- 跨过相邻 item 中线时交换位置
- 松手落位，更新 store

**替代方案**:
- 上移/下移箭头 → 交互弱，不直观（用户明确要求拖拽）
- 三方 drag lib → 增加包体积，API 不稳定

### 3. Store 结构设计

```js
// store/data
{
  homeTabs: [
    { type: 'all' },                                        // index 0 固定
    { type: 'group', groupId: 'xxx', name: '旅行' },
  ],
  homeTabsConfigured: false,   // 首次手动配置后 = true
  activeHomeTabIndex: 0,       // 当前选中的 tab
}
```

**原因**: 用 `type` 区分"全部"和分组 tab，`homeTabsConfigured` 区分默认/手动配置。

### 4. 持久化策略

**选择**: `homeTabsConfigured` 区分首次默认和手动配置。

- Storage key: `gb-home-tabs`
- `store.onChange` 自动写 storage
- `onLaunch` 时从 storage 恢复
- 若 storage 为空 → `getDefaultTabs()`: 取 createTime 最早的 4 个分组 + `configured: false`
- 用户在设置页做任何操作 → `configured: true`，不再走默认

### 5. 分组同步策略

**删除分组**: `groups/index.js` 删除后调用 `store.data.homeTabs = store.data.homeTabs.filter(t => t.groupId !== deletedId)`，若 active index 超出范围则重置为 0。

**改名分组**: `store.onChange` 按 groupId 刷新 `homeTabs[].name`。

**首次加载校验**: 首页 onShow 时过滤掉已删除分组（`groupId` 在 groups 集合中不存在）。

## Risks / Trade-offs

- **拖拽体验差异**: 不同设备（iOS/Android）触摸响应可能有细微差异 → 长按 500ms 阈值 + 10px move 容差避免误触
- **Westore 维护**: dntzhang 的仓库可能未来停止维护 → 核心仅 100 行代码，可 fork 或直接内联到项目
- **Tab 过多性能**: 7 个 tab + 标签筛选 + 瀑布流 → 实测中 iPhone 6s 无卡顿即可
- **Storage 容量**: 7 个 tab 配置 < 1KB → 无容量风险
