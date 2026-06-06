## ADDED Requirements

### Requirement: 故事卡片
story-card 组件 SHALL 展示故事标题、内容预览和简介标记。

#### Scenario: 简介故事卡片
- **WHEN** 故事的 isIntro 为 true
- **THEN** 卡片标题前显示 ★ 图标，卡片有微妙的强调背景色

#### Scenario: 普通故事卡片
- **WHEN** 故事的 isIntro 为 false
- **THEN** 卡片显示标题和内容前 50 字预览

### Requirement: 点击跳转
点击故事卡片 SHALL 跳转到故事阅读页。

#### Scenario: 点击阅读故事
- **WHEN** 用户点击故事卡片
- **THEN** 跳转到故事阅读页，传入故事 ID