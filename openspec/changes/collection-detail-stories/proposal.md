## Why

图片集详情是用户深入了解单个图片集的核心页面。用户在此查看所有图片、标签、分组信息，以及关联的故事。故事编辑器支持 AI 辅助创作，通过调用 GPT-4o 多模态 API 根据图片和提示词生成故事或简介。

## What Changes

- 新增 `pages/collection/index.*` 图片集详情页
- 新增 `pages/story/read/` 故事阅读页
- 新增 `pages/story/edit/` 故事编辑器（含 AI 辅助）
- 新增 `components/image-carousel/` 图片走马灯组件
- 新增 `components/story-card/` 故事卡片组件
- 新增 5 个云函数：getCollectionDetail, addStory, updateStory, deleteStory, aiGenerate

## Capabilities

### New Capabilities

- `collection-detail`: 图片集详情页，顶部全宽 swiper 走马灯，标签列表，归属分组，故事列表
- `image-carousel`: 图片走马灯组件，全宽显示，支持手动滑动和指示器
- `story-read`: 故事阅读页，展示故事标题和正文
- `story-editor`: 故事编辑器，标题+正文输入，AI 辅助功能区，设为简介
- `story-card`: 故事卡片组件，列表展示，简介标记
- `get-collection-detail-api`: 云函数 getCollectionDetail
- `story-crud-api`: 云函数 addStory/updateStory/deleteStory
- `ai-generate-api`: 云函数 aiGenerate，调用 OpenAI GPT-4o

### Modified Capabilities

（无）

## Impact

- `pages/collection/index.*` — 新增
- `pages/story/read/` — 新增
- `pages/story/edit/` — 新增
- `components/image-carousel/` — 新增
- `components/story-card/` — 新增
- `cloudfunctions/getCollectionDetail/` — 新增
- `cloudfunctions/addStory/` — 新增
- `cloudfunctions/updateStory/` — 新增
- `cloudfunctions/deleteStory/` — 新增
- `cloudfunctions/aiGenerate/` — 新增
- 依赖 `infrastructure-theme` 的样式体系