## ADDED Requirements

### Requirement: Westore 全局 store
系统 SHALL 引入 Westore 作为全局状态管理，store 包含 `homeTabs`、`homeTabsConfigured`、`activeHomeTabIndex` 字段。

#### Scenario: store 初始化
- **WHEN** 应用启动
- **THEN** store 从 Storage 恢复 homeTabs 数据，若无则调用 getDefaultTabs() 填充默认值

#### Scenario: store 变更同步
- **WHEN** store.data 任一字段发生变化
- **THEN** `store.onChange` 自动将 homeTabs 序列化写入 Storage

### Requirement: 跨页面同步
所有引用 store 的页面/组件 SHALL 在 store 数据变化时自动更新。

#### Scenario: 设置页修改同步到首页
- **WHEN** 用户在设置页修改 tabs 配置
- **THEN** 用户切换到首页后 tabs 自动更新为新配置

#### Scenario: 分组删除同步
- **WHEN** 用户在分组管理页删除一个分组
- **THEN** store 中对应的 tab 自动移除，首页 tabs 同步更新

#### Scenario: 分组改名同步
- **WHEN** 用户在分组管理页修改分组名称
- **THEN** store 中对应 tab 的 name 同步更新

### Requirement: 默认值逻辑
`utils/homeTabs.js` SHALL 提供 `getDefaultTabs()` 函数，取 groups 集合中 createTime 最早的 4 个分组。

#### Scenario: 分组充足
- **WHEN** 用户有 5 个以上分组且未配置 tabs
- **THEN** 返回 [{type:'all'}] + 前 4 个最早分组

#### Scenario: 分组不足
- **WHEN** 用户只有 2 个分组且未配置 tabs
- **THEN** 返回 [{type:'all'}] + 仅有的 2 个分组

#### Scenario: 无分组
- **WHEN** 用户没有任何分组且未配置 tabs
- **THEN** 返回 [{type:'all'}]

### Requirement: Westore create 封装
`utils/create.js` SHALL 提供与原生 `Page()` 和 `Component()` 兼容的 create 函数，自动注入 store。

#### Scenario: 页面使用 create
- **WHEN** 页面调用 `create(store, { data: {...}, onLoad() {...} })`
- **THEN** 页面实例可访问 `this.store`，`this.update()` 自动 diff 并 setData

#### Scenario: 组件使用 create
- **WHEN** 组件调用 `create({ properties: {...}, data: {...} })`
- **THEN** 组件实例可访问 `this.store`，从父页面继承 store 引用
