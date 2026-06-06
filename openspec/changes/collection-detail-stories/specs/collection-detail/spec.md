## ADDED Requirements

### Requirement: 图片走马灯
详情页顶部 SHALL 显示全宽 swiper 走马灯，展示图片集的所有图片，支持手动滑动和圆点指示器。

#### Scenario: 单图不显示指示器
- **WHEN** 图片集只有 1 张图片
- **THEN** 走马灯不显示圆点指示器，不可滑动

#### Scenario: 多图可滑动
- **WHEN** 图片集有 5 张图片
- **THEN** 走马灯显示 5 个圆点指示器，可手动滑动切换图片

### Requirement: 标题展示
详情页 SHALL 显示图片集标题。

#### Scenario: 标题显示
- **WHEN** 进入图片集详情页
- **THEN** 标题显示在走马灯下方

### Requirement: 标签展示
详情页 SHALL 显示图片集的所有标签，使用 TDesign t-tag 组件。

#### Scenario: 标签列表
- **WHEN** 图片集有 3 个标签
- **THEN** 走马灯下方显示 3 个标签 tag

### Requirement: 分组展示
详情页 SHALL 显示图片集的归属分组名称。

#### Scenario: 分组信息
- **WHEN** 图片集有归属分组
- **THEN** 显示分组名称，点击可跳转到分组详情

### Requirement: 故事列表
详情页 SHALL 展示该图片集的所有故事，按创建时间倒序，简介故事标记 ★。

#### Scenario: 故事列表展示
- **WHEN** 图片集有 3 条故事，其中 1 条为简介
- **THEN** 显示 3 个故事卡片，简介故事卡片有 ★ 标记

#### Scenario: 无故事时
- **WHEN** 图片集没有故事
- **THEN** 显示空状态提示"还没有故事，点击下方按钮创建"

### Requirement: 新增故事入口
详情页 SHALL 在故事列表下方显示「新增故事」按钮。

#### Scenario: 点击新增故事
- **WHEN** 用户点击新增故事按钮
- **THEN** 跳转到故事编辑器页面