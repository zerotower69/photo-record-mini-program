# publish-page Specification

## Purpose
TBD - created by archiving change publish-collection. Update Purpose after archive.
## Requirements
### Requirement: 图片选择
发布页 SHALL 支持从相册选择 1-9 张图片，使用 `wx.chooseMedia` API。

#### Scenario: 选择图片成功
- **WHEN** 用户点击图片选择区域并选择 3 张图片
- **THEN** 显示 3 张图片预览，可删除单张

#### Scenario: 超过 9 张限制
- **WHEN** 用户已选择 9 张图片后继续选择
- **THEN** 提示"最多选择 9 张图片"

### Requirement: 图片上传云存储
选择图片后 SHALL 立即上传到云存储，获取 fileID 和宽高信息。

#### Scenario: 上传成功
- **WHEN** 图片选择完成
- **THEN** 每张图片显示上传进度，上传完成后获得 fileID 和 width/height

#### Scenario: 上传失败重试
- **WHEN** 某张图片上传失败
- **THEN** 显示失败状态，用户可点击重试

### Requirement: 标题输入
发布页 SHALL 包含标题输入框，标题为必填项。

#### Scenario: 标题为空时发布
- **WHEN** 用户未填写标题点击发布
- **THEN** 显示"请输入标题"错误提示

### Requirement: 标签多选
发布页 SHALL 支持从已有标签中多选，通过 tag-selector 组件实现。

#### Scenario: 选择标签
- **WHEN** 用户点击标签选择区域
- **THEN** 弹出标签列表，可多选标签

#### Scenario: 新建标签
- **WHEN** 用户在标签选择器中输入新标签名称
- **THEN** 创建新标签并自动选中

### Requirement: 分组单选
发布页 SHALL 支持从已有分组中选择一个。

#### Scenario: 选择分组
- **WHEN** 用户点击分组选择区域
- **THEN** 弹出分组列表，可单选一个分组

### Requirement: 发布流程
填写完整信息后，用户 SHALL 可以点击发布按钮提交。

#### Scenario: 发布成功
- **WHEN** 用户填写标题、选择图片、标签和分组后点击发布
- **THEN** 调用 publishCollection 云函数，成功后跳转回首页并显示"发布成功"提示

#### Scenario: 发布失败
- **WHEN** 云函数调用失败
- **THEN** 显示错误提示，用户可重新发布

