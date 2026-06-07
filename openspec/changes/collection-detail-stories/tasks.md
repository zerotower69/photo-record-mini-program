## 1. 云函数

- [x] 1.1 创建 `cloudfunctions/getCollectionDetail/index.js`：查询图片集 + 关联 stories
- [x] 1.2 创建 `cloudfunctions/getCollectionDetail/package.json`
- [x] 1.3 创建 `cloudfunctions/addStory/index.js`：新增故事，简介唯一性处理，更新 image_collections intro 字段
- [x] 1.4 创建 `cloudfunctions/addStory/package.json`
- [x] 1.5 创建 `cloudfunctions/updateStory/index.js`：更新故事，简介唯一性处理
- [x] 1.6 创建 `cloudfunctions/updateStory/package.json`
- [x] 1.7 创建 `cloudfunctions/deleteStory/index.js`：删除故事，清除 intro 引用
- [x] 1.8 创建 `cloudfunctions/deleteStory/package.json`
- [x] 1.9 创建 `cloudfunctions/aiGenerate/index.js`：参数校验、次数限制、fileID 转临时 URL、调用 GPT-4o API
- [x] 1.10 创建 `cloudfunctions/aiGenerate/package.json`
- [x] 1.11 扩展 `cloudfunctions/updateCollection/index.js`：支持 images 字段更新 + deletedFileIDs 云存储清理
- [x] 1.12 创建 `cloudfunctions/deleteCollection/index.js`：级联删除 stories + 云存储图片 + image_collections 记录
- [x] 1.13 创建 `cloudfunctions/deleteCollection/package.json`
- [x] 1.14 创建 `cloudfunctions/deleteCollection/config.json`

## 2. 组件

- [x] 2.1 创建 `components/image-carousel/`：全宽 swiper 走马灯，tap → previewImage（json/wxml/js/less）
- [x] 2.2 创建 `components/story-card/`：故事卡片（json/wxml/js/less）
- [x] 2.3 更新 `components/waterfall-card/`：图片区 catch:tap → previewImage，swiper current 追踪

## 3. 图片集详情页

- [x] 3.1 创建 `pages/collection/index.json`
- [x] 3.2 创建 `pages/collection/index.wxml`：走马灯 + 标题 + 标签 + 分组 + 故事列表 + 可展开浮动按钮组
- [x] 3.3 创建 `pages/collection/index.js`：加载详情数据、故事列表渲染、FAB 展开/收起、编辑/新增/删除操作
- [x] 3.4 创建 `pages/collection/index.less`：详情页样式、浮动按钮组样式

## 4. 故事阅读页

- [x] 4.1 创建 `pages/story/read/index.json`
- [x] 4.2 创建 `pages/story/read/index.wxml`：标题 + 正文
- [x] 4.3 创建 `pages/story/read/index.js`：加载故事数据
- [x] 4.4 创建 `pages/story/read/index.less`：阅读页样式

## 5. 故事编辑器

- [x] 5.1 创建 `pages/story/edit/index.json`
- [x] 5.2 创建 `pages/story/edit/index.wxml`：标题输入 + 正文 textarea + AI 功能区 + 简介 checkbox + 保存按钮
- [x] 5.3 创建 `pages/story/edit/index.js`：编辑器逻辑、AI 调用、保存逻辑
- [x] 5.4 创建 `pages/story/edit/index.less`：编辑器样式

## 6. 发布页双模式

- [x] 6.1 更新 `pages/publish/index.js`：mode 参数解析、edit 模式预填数据、提交分流、deletedFileIDs 计算
- [x] 6.2 更新 `pages/publish/index.wxml`：按钮文案动态（发布/保存修改）

## 7. 验证

- [ ] 7.1 图片集详情页走马灯正常显示，多图可滑动
- [ ] 7.2 标签和分组信息正确展示
- [ ] 7.3 故事列表正常展示，简介故事有 ★ 标记
- [ ] 7.4 故事阅读页正常显示
- [ ] 7.5 故事编辑器保存和编辑功能正常
- [ ] 7.6 AI 生成功能正常（需配置 API Key）
- [ ] 7.7 简介唯一性逻辑正确
- [ ] 7.8 瀑布流卡片点击图片预览大图正常（单图/多图）
- [ ] 7.9 详情页走马灯点击图片预览大图正常
- [ ] 7.10 浮动按钮组展开/收起动画流畅
- [ ] 7.11 编辑图片集：预填正确、可增删图片、保存成功
- [ ] 7.12 编辑时删除的旧图片云存储文件被清理
- [ ] 7.13 删除图片集二次确认 → 级联删除 stories → 清理云存储 → 返回上一页
- [ ] 7.14 云函数 updateCollection 支持 images + deletedFileIDs
- [ ] 7.15 云函数 deleteCollection 级联删除逻辑正确