## Why

图片集详情是用户深入了解单个图片集的核心页面。用户在此查看所有图片、标签、分组信息，以及关联的故事。故事编辑器支持 AI 辅助创作，通过调用 GPT-4o 多模态 API 根据图片和提示词生成故事或简介。此外，支持从首页和详情页查看大图、编辑图片集、删除图片集等操作。

## What Changes

### 图片集详情页
- 新增 `pages/collection/index.*` 图片集详情页
- 新增 `pages/story/read/` 故事阅读页
- 新增 `pages/story/edit/` 故事编辑器（含 AI 辅助）
- 新增 `components/image-carousel/` 图片走马灯组件
- 新增 `components/story-card/` 故事卡片组件
- 可展开浮动按钮组（编辑 / 新增故事 / 删除）

### 图片预览
- 瀑布流卡片图片区点击 → `wx.previewImage` 查看大图
- 详情页走马灯图片点击 → `wx.previewImage` 查看大图

### 编辑图片集
- 发布页支持 create / edit 双模式
- edit 模式预填已有数据，支持图片增删
- 编辑时删除的图片自动清理云存储文件

### 删除图片集
- 删除确认对话框
- 级联删除关联 stories
- 清理云存储中的图片文件

### 云函数
- 新增 7 个云函数：getCollectionDetail, addStory, updateStory, deleteStory, aiGenerate
- 扩展 `updateCollection` 支持 images 和 deletedFileIDs
- 新增 `deleteCollection` 支持级联删除

## Capabilities

### New Capabilities

- `collection-detail`: 图片集详情页，顶部全宽 swiper 走马灯，标签列表，归属分组，故事列表
- `image-carousel`: 图片走马灯组件，全宽显示，支持手动滑动和指示器，tap 预览大图
- `image-preview`: 瀑布流卡片图片区和详情页走马灯点击触发 wx.previewImage 查看大图
- `collection-fab-group`: 详情页右下角可展开浮动按钮组（编辑/新增故事/删除）
- `collection-delete`: 删除图片集，级联删除关联 stories 和云存储图片
- `publish-dual-mode`: 发布页支持 create/edit 双模式，编辑模式预填数据、支持图片增删
- `story-read`: 故事阅读页，展示故事标题和正文
- `story-editor`: 故事编辑器，标题+正文输入，AI 辅助功能区，设为简介
- `story-card`: 故事卡片组件，列表展示，简介标记
- `get-collection-detail-api`: 云函数 getCollectionDetail
- `story-crud-api`: 云函数 addStory/updateStory/deleteStory
- `ai-generate-api`: 云函数 aiGenerate，调用 OpenAI GPT-4o
- `update-collection-extended`: 云函数 updateCollection 扩展支持 images + deletedFileIDs
- `delete-collection-api`: 云函数 deleteCollection

### Modified Capabilities

- `waterfall-card`: 图片区新增 catch:tap → previewImage，swiper 追踪 current 索引
- `publish-page`: 支持 create/edit 双模式

## Impact

- `pages/collection/index.*` — 新增/重写
- `pages/story/read/` — 新增
- `pages/story/edit/` — 新增
- `components/image-carousel/` — 新增/更新（新增 tap preview）
- `components/story-card/` — 新增
- `components/waterfall-card/index.*` — 更新（新增 image tap preview）
- `pages/publish/index.*` — 更新（双模式支持）
- `cloudfunctions/getCollectionDetail/` — 新增
- `cloudfunctions/addStory/` — 新增
- `cloudfunctions/updateStory/` — 新增
- `cloudfunctions/deleteStory/` — 新增
- `cloudfunctions/aiGenerate/` — 新增
- `cloudfunctions/updateCollection/` — 更新（扩展 images + deletedFileIDs）
- `cloudfunctions/deleteCollection/` — 新增
- 依赖 `infrastructure-theme` 的样式体系