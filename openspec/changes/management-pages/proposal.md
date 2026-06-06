## Why

用户需要管理标签、分组、浏览故事集、查看个人信息等。这些管理页面是应用的"控制面板"，提供内容组织和个人设置能力。

## What Changes

- 新增 `pages/stories/index.*` 故事集列表页
- 新增 `pages/tags/index.*` 标签管理页
- 新增 `pages/groups/index.*` 分组管理页
- 新增 `pages/group/detail/` 分组详情页
- 改造 `pages/my/index.*` 我的页面
- 改造 `pages/search/index.*` 搜索页
- 改造 `pages/setting/index.*` 设置页
- 新增 `components/empty-state/` 空状态组件
- 新增 2 个云函数：manageTag, manageGroup

## Capabilities

### New Capabilities

- `stories-list`: 故事集列表页，浏览所有故事
- `tags-management`: 标签管理，增删改，改名时批量同步 image_collections
- `groups-management`: 分组管理，增删改，改名时批量同步 image_collections
- `group-detail`: 分组详情，展示该分组下的图片集
- `my-page`: 我的页面，图片集数量、管理入口、设置入口
- `search-page`: 搜索页，关键词搜索图片集
- `settings-page`: 设置页，主题切换等
- `empty-state`: 空状态组件，统一空数据展示
- `manage-tag-api`: 云函数 manageTag
- `manage-group-api`: 云函数 manageGroup

### Modified Capabilities

（无）

## Impact

- `pages/stories/index.*` — 新增
- `pages/tags/index.*` — 新增
- `pages/groups/index.*` — 新增
- `pages/group/detail/` — 新增
- `pages/my/index.*` — 改造
- `pages/search/index.*` — 改造
- `pages/setting/index.*` — 改造
- `components/empty-state/` — 新增
- `cloudfunctions/manageTag/` — 新增
- `cloudfunctions/manageGroup/` — 新增
- 依赖 `infrastructure-theme` 和 `cloud-functions`