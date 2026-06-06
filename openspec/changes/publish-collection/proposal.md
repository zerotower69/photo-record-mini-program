## Why

用户需要将图片上传到云端并组织为图片集。发布页是内容创作的核心入口，需要支持选择多张图片、填写标题、关联标签和分组，并写入云数据库。

## What Changes

- **BREAKING**: 重写 `pages/release/index.*` 为 `pages/publish/index.*`，从模板动态发布改为图片集发布
- 新增 `components/tag-selector/` 标签选择器组件
- 新增云函数 `publishCollection` 和 `updateCollection`
- 发布流程：选择图片 → 上传云存储 → 填写信息 → 写入数据库

## Capabilities

### New Capabilities

- `publish-page`: 发布图片集页面，支持图片上传（1-9张）、标题输入、标签多选、分组单选、表单校验
- `tag-selector`: 标签选择器组件，支持多选标签、新建标签
- `publish-collection-api`: 云函数 publishCollection，上传图片到云存储，写入 image_collections
- `update-collection-api`: 云函数 updateCollection，更新图片集信息，同步冗余字段

### Modified Capabilities

（无）

## Impact

- `pages/publish/index.*` — 重写现有 `pages/release/`
- `components/tag-selector/` — 新增
- `cloudfunctions/publishCollection/` — 新增
- `cloudfunctions/updateCollection/` — 新增
- 依赖 `infrastructure-theme` 的样式体系和云开发初始化