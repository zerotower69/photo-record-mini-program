## Why

用户发布图片集后按分组管理内容，但首页目前只能用标签筛选，无法快速按分组切换视图。用户希望首页顶部有分组 tabs，并能在设置里自定义哪些分组出现在 tab 栏以及它们的顺序。

## What Changes

- 引入 Westore 全局状态管理库（1KB 轻量方案），统一管理首页 tabs 配置
- 新增 `components/home-tabs/`：首页横向可滚动分组 tabs 组件，"全部"固定第一位
- 新增 `components/tab-config/`：设置页拖拽排序列表，支持长按拖拽、删除、添加分组
- 修改 `components/settings-panel/`：新增"首页标签"配置区，嵌入 tab-config 组件
- 修改 `pages/home/`：集成 home-tabs 作为一级过滤，保留标签筛选作为二级过滤
- 新增 `utils/homeTabs.js`：默认取创建时间最早的 4 个分组，Storage 持久化
- 新增 `store/index.js` + `utils/create.js`：Westore store 和 create 封装
- 修改 `pages/groups/`：删除分组时自动清理 homeTabs 中的失效引用
- tabs 上限 7 个（1 个"全部" + 最多 6 个分组）

## Capabilities

### New Capabilities

- `home-tabs`: 首页顶部横向滚动分组 tabs，含"全部"固定位，点击切换分组筛选，数据同步自 Westore store
- `home-tabs-config`: 设置页内的首页标签拖拽排序配置区，长按 500ms 进入拖拽模式（iOS 风格），支持删除和添加
- `home-tabs-store`: Westore 全局 store 管理 homeTabs 状态，跨页面自动同步，Storage 持久化

### Modified Capabilities

- `settings-page`: 设置页新增"首页标签"配置区
- `groups-management`: 删除分组时需清理 homeTabs 引用，改名时同步 homeTabs 中的 name

## Impact

- `package.json` — 新增 `westore` 依赖
- `store/index.js` — NEW，Westore 全局 store
- `utils/create.js` — NEW，Westore create 封装
- `utils/homeTabs.js` — NEW，tabs 默认逻辑 + Storage 读写
- `components/home-tabs/` — NEW，首页 tabs 组件
- `components/tab-config/` — NEW，拖拽排序配置组件
- `components/settings-panel/` — MOD，新增 tab-config 配置区
- `pages/home/` — MOD，集成 home-tabs + 二级标签筛选
- `pages/groups/` — MOD，删除/改名时同步 store
