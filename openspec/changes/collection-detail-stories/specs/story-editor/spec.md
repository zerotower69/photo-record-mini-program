## ADDED Requirements

### Requirement: 故事编辑
故事编辑器 SHALL 包含标题输入框和正文 textarea。

#### Scenario: 输入标题和内容
- **WHEN** 用户在编辑器中输入标题和正文
- **THEN** 标题和正文实时显示在输入区域

### Requirement: AI 辅助功能
编辑器 SHALL 提供 AI 辅助功能区，支持选择图片集中的图片（多选）和输入提示词，调用 aiGenerate 云函数生成文本。

#### Scenario: AI 生成故事
- **WHEN** 用户选择 2 张图片，输入 prompt "请根据这些图片写一段浪漫的故事"，点击生成
- **THEN** 调用 aiGenerate 云函数，返回生成的文本，填充到正文区域

#### Scenario: AI 生成中
- **WHEN** AI 正在生成文本
- **THEN** 显示 loading 状态，禁用生成按钮

#### Scenario: AI 生成失败
- **WHEN** AI 调用失败或超时
- **THEN** 显示错误提示"AI 生成失败，请重试"

### Requirement: 设为简介
编辑器 SHALL 提供「设为图片集简介」checkbox，选中后该故事将成为图片集的简介。

#### Scenario: 设为简介
- **WHEN** 用户勾选「设为图片集简介」并保存
- **THEN** 该故事的 isIntro 设为 true，同图片集其他故事的 isIntro 设为 false

### Requirement: 保存故事
编辑器 SHALL 提供保存按钮，保存后返回图片集详情页。

#### Scenario: 保存新故事
- **WHEN** 用户填写标题和内容后点击保存
- **THEN** 调用 addStory 云函数，成功后返回详情页，故事列表刷新

#### Scenario: 保存编辑的故事
- **WHEN** 用户在编辑模式修改已有故事并保存
- **THEN** 调用 updateStory 云函数，成功后返回详情页