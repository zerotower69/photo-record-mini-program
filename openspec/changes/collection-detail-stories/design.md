## Context

图片集详情页是内容消费的核心场景。用户在此查看图片、标签、分组、故事。故事编辑器支持 AI 辅助，通过调用 GPT-4o 多模态 API 根据选中的图片和用户 prompt 生成文本。

此外，用户可以从首页瀑布流和详情页走马灯查看大图，可以通过详情页浮动按钮组编辑或删除图片集。

## Goals / Non-Goals

**Goals:**
- 顶部全宽 swiper 走马灯展示所有图片
- 标签和分组信息展示
- 故事列表，支持标记简介故事
- 故事编辑器：标题+正文，AI 辅助生成
- 一条故事可设为图片集简介
- 瀑布流卡片和详情页走马灯 tap 查看大图
- 详情页可展开浮动按钮组：编辑 / 新增故事 / 删除
- 发布页复用为编辑页（create/edit 双模式）
- 删除图片集时级联删除关联 stories 和云存储图片

**Non-Goals:**
- 不支持富文本编辑器（故事内容为纯文本）
- 不实现图片编辑/删除功能（初期简化）→ 已改为支持编辑

## Decisions

### 1. AI 调用：先获取临时 URL 再调用 GPT-4o

**选择**: 云函数接收 fileID 数组，调用 `cloud.getTempFileURL` 获取临时链接，再传给 GPT-4o API。

**原因**: 微信云存储的 fileID 不是公开 URL，需要转换为临时链接。临时链接有效期 2 小时，足够 AI 调用使用。

### 2. 简介唯一性

**选择**: 每个图片集只有一条故事可设为简介。当新故事设为简介时，先取消旧故事的 isIntro 标记。

**原因**: 瀑布流卡片只显示一条简介，多条简介会造成混乱。

### 3. AI 调用次数限制

**选择**: 每个用户每天最多调用 20 次 AI 生成。

**原因**: 控制 AI API 成本，避免滥用。云函数查询当日调用次数记录。

### 4. 图片预览：wx.previewImage

**选择**: 瀑布流卡片图片区使用 `catch:tap` 阻止冒泡，调用 `wx.previewImage()` 预览大图；info 区保持 `bind:tap` 跳转详情页。详情页 image-carousel 同样支持 tap 预览。

**原因**: `wx.previewImage` 是微信原生全屏图片查看器，支持缩放、滑动、保存，用户体验最佳。`catch:tap` 阻止事件冒泡，确保图片区 tap 不触发卡片级 tap。

**多图 swiper**: 通过 `bindchange` 追踪 swiper 当前页索引，`wx.previewImage` 的 `current` 参数指向当前显示的图片。

### 5. 浮动按钮组：展开/收起

**选择**: 详情页右下角一个主按钮（+ 图标），点击展开三个子按钮（编辑 ✏️ / 新增 ➕ / 删除 🗑️），展开时主按钮旋转 45° 变为关闭图标。再次点击主按钮或点击遮罩层收起。

**原因**: 符合 Material Design FAB 展开模式，用户熟悉。相比三个独立按钮，展开式更简洁，不遮挡内容。

### 6. 发布页双模式复用

**选择**: 发布页通过 query 参数 `mode=create|edit` 切换模式：
- create: 原有发布逻辑，空表单
- edit: `onLoad` 调用 `getCollectionDetail` 预填数据，fileID 转为 tempFileURL 用于预览，`uploadStatus` 标记为 `success`（已上传的旧图片无需重新上传）

编辑提交时：
- `images` 包含保留的旧图（已有 fileID）+ 新上传的图（新 fileID）
- 计算 `deletedFileIDs = originalFileIDs - currentFileIDs`，传给云函数清理云存储
- 调用 `updateCollection` 云函数

**原因**: 发布和编辑使用相同的 UI（图片选择、标题、标签、分组），复用避免重复代码。通过 mode 参数区分逻辑，改动最小。

### 7. 删除级联策略

**选择**: `deleteCollection` 云函数在删除图片集时：
1. 查询并删除所有关联的 stories（`imageCollectionId === collectionId`）
2. 删除云存储中的图片文件（`cloud.deleteFile`）
3. 删除 `image_collections` 记录

前端弹出 `t-dialog` 二次确认后执行。

**原因**: 避免留下孤儿数据。云存储文件删除失败不阻塞主流程（非致命错误）。

### 8. TDesign 图标选择

**选择**: 主按钮用 `add`/`close`，子按钮用 `edit`、`add`、`delete`。

## Risks / Trade-offs

- **AI API 费用**: GPT-4o 多模态 API 按 token 计费。→ 每日调用次数限制
- **临时 URL 过期**: 如果用户过长时间不操作，AI 调用时临时 URL 可能已过期。→ 调用前重新获取
- **简介引用完整性**: 删除故事时需清除 image_collections 中的 introStoryId。→ deleteStory 云函数联动更新
- **编辑图片数据一致性**: 编辑时需正确跟踪旧 fileID 以清理云存储。→ `originalFileIDs` 数组精确跟踪，新增图片 fileID 为空
- **级联删除风险**: 删除图片集不可逆，需二次确认。→ t-dialog 明确告知影响范围