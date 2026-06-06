## ADDED Requirements

### Requirement: 关键词搜索
搜索页 SHALL 支持按关键词搜索图片集标题。

#### Scenario: 搜索匹配
- **WHEN** 用户输入"旅行"并搜索
- **THEN** 显示标题包含"旅行"的图片集列表

#### Scenario: 无搜索结果
- **WHEN** 搜索关键词无匹配结果
- **THEN** 显示空状态提示"未找到相关图片集"

### Requirement: 搜索结果展示
搜索结果 SHALL 以列表形式展示，每项显示封面图、标题、标签。

#### Scenario: 搜索结果
- **WHEN** 搜索返回 3 个结果
- **THEN** 显示 3 个结果项，每项包含首张图片缩略图、标题、标签