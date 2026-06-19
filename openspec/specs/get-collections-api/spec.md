# get-collections-api Specification

## Purpose
TBD - created by archiving change home-waterfall. Update Purpose after archive.
## Requirements
### Requirement: 瀑布流数据查询
云函数 `getCollections` SHALL 查询 `image_collections` 集合，按 `createTime` 倒序排列，支持分页。

#### Scenario: 首页查询
- **WHEN** 调用 `getCollections({ pageSize: 20, pageNum: 1 })`
- **THEN** 返回最多 20 条图片集记录，按创建时间倒序

#### Scenario: 分页查询
- **WHEN** 调用 `getCollections({ pageSize: 20, pageNum: 2 })`
- **THEN** 返回第 21-40 条记录

### Requirement: 简介故事关联
查询结果 SHALL 包含简介故事的前 50 字预览（`introStoryPreview`），通过关联 `stories` 集合中 `isIntro: true` 的记录获取。

#### Scenario: 有简介故事的图片集
- **WHEN** 图片集有 introStoryId 且对应故事存在
- **THEN** 返回的 introStoryPreview 字段包含该故事内容的前 50 个字符

#### Scenario: 无简介故事的图片集
- **WHEN** 图片集 introStoryId 为 null
- **THEN** 返回的 introStoryPreview 字段为 null

### Requirement: 标签筛选
当传入 `tagId` 参数时，云函数 SHALL 只返回包含该标签的图片集。

#### Scenario: 按标签筛选
- **WHEN** 调用 `getCollections({ tagId: "xxx", pageSize: 20, pageNum: 1 })`
- **THEN** 只返回 tagIds 数组包含 "xxx" 的图片集

### Requirement: 分组筛选
当传入 `groupId` 参数时，云函数 SHALL 只返回属于该分组的图片集。

#### Scenario: 按分组筛选
- **WHEN** 调用 `getCollections({ groupId: "yyy", pageSize: 20, pageNum: 1 })`
- **THEN** 只返回 groupId 等于 "yyy" 的图片集

### Requirement: 关键词搜索
当传入 `keyword` 参数时，云函数 SHALL 在标题中模糊匹配。

#### Scenario: 关键词搜索
- **WHEN** 调用 `getCollections({ keyword: "旅行", pageSize: 20, pageNum: 1 })`
- **THEN** 只返回标题包含"旅行"的图片集

### Requirement: 权限控制
云函数 SHALL 只返回当前用户（`auth.openid`）的图片集。

#### Scenario: 用户数据隔离
- **WHEN** 用户 A 调用 getCollections
- **THEN** 只返回 `_openid` 等于用户 A 的 openid 的图片集

