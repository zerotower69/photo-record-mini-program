## ADDED Requirements

### Requirement: 故事集列表展示
故事集列表页 SHALL 展示所有故事，按更新时间倒序，每个故事卡片显示标题、内容预览、所属图片集标题、是否为简介。

#### Scenario: 故事列表加载
- **WHEN** 用户切换到故事集 Tab
- **THEN** 显示所有故事列表，按 updateTime 倒序

#### Scenario: 空故事列表
- **WHEN** 用户没有任何故事
- **THEN** 显示空状态提示

### Requirement: 故事筛选
列表页 SHALL 支持按图片集筛选故事。

#### Scenario: 按图片集筛选
- **WHEN** 用户选择一个图片集进行筛选
- **THEN** 只显示该图片集下的故事

### Requirement: 点击跳转
点击故事 SHALL 跳转到对应的图片集详情页。

#### Scenario: 点击故事跳转
- **WHEN** 用户点击一条故事
- **THEN** 跳转到对应图片集的详情页