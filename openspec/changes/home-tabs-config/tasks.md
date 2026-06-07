## 1. Westore 基础设施

- [x] 1.1 安装 `westore` npm 依赖，`npm install westore --save`
- [x] 1.2 构建 npm：微信开发者工具 → 工具 → 构建 npm
- [x] 1.3 创建 `store/index.js`：定义全局 store（homeTabs, homeTabsConfigured, activeHomeTabIndex），配置 onChange 自动写 Storage
- [x] 1.4 创建 `utils/create.js`：封装 Westore create，兼容 Page 和 Component
- [x] 1.5 修改 `app.js`：onLaunch 时从 Storage 恢复 store 数据（store/index.js import 时自动完成）

## 2. homeTabs 工具模块

- [x] 2.1 创建 `utils/homeTabs.js`：实现 `getDefaultTabs()` 取 createTime 最早的 4 个分组 + `syncGroups(groups)` 过滤已删除分组

## 3. 首页 tabs 组件

- [x] 3.1 创建 `components/home-tabs/index.json`
- [x] 3.2 创建 `components/home-tabs/index.wxml`：横向 scroll-view + "全部"(固定) + 分组 tabs，active 态底部指示器
- [x] 3.3 创建 `components/home-tabs/index.js`：监听 store homeTabs，点击切换 active index，触发 change 事件
- [x] 3.4 创建 `components/home-tabs/index.less`：横向布局、active 品牌色、指示器动画

## 4. 拖拽排序配置组件

- [x] 4.1 创建 `components/tab-config/index.json`
- [x] 4.2 创建 `components/tab-config/index.wxml`：列表 + "全部"锁定行 + 拖拽项 + 删除按钮 + 添加按钮 + group-selector 弹窗
- [x] 4.3 创建 `components/tab-config/index.js`：长按 500ms 拖拽逻辑（touchstart/touchmove/touchend），添加/删除分组，store 写入
- [x] 4.4 创建 `components/tab-config/index.less`：列表样式 + 拖拽态（translateY + z-index + scale(1.05) + box-shadow）+ 删除按钮

## 5. 设置页集成

- [x] 5.1 修改 `components/settings-panel/index.wxml`：在"外观"和"关于"之间插入 `tab-config` 组件
- [x] 5.2 修改 `components/settings-panel/index.json`：注册 tab-config + group-selector 依赖

## 6. 首页改造

- [x] 6.1 修改 `pages/home/index.wxml`：替换/结合筛选工具栏，顶部放 `<home-tabs />`，下方保留标签筛选按钮
- [x] 6.2 修改 `pages/home/index.js`：初始化默认 tabs、监听 tab change 设置 groupId 筛选参数
- [x] 6.3 修改 `pages/home/index.json`：注册 home-tabs 组件

## 7. 分组管理页同步

- [x] 7.1 修改 `pages/groups/index.js`：删除分组后调用 `syncGroupsWithTabs()` 清理 store
- [x] 7.2 修改 `pages/groups/index.js`：改名分组后更新 store 中对应 tab 的 name

## 8. 验证

- [ ] 8.1 首页 tabs 默认显示最早的 4 个分组，点击切换筛选正常
- [ ] 8.2 分组 tabs 与标签筛选共存，二级过滤正确
- [ ] 8.3 设置页配置列表显示正常，拖拽排序可用
- [ ] 8.4 删除/改名分组后首页 tabs 自动同步
- [ ] 8.5 拖拽体验：长按振动 + 视觉提升 + 交换位置 + 松手落位
- [ ] 8.6 添加分组弹窗正常，已达上限的分组置灰
- [ ] 8.7 Storage 持久化：关闭重开后 tabs 配置保持
