## ADDED Requirements

### Requirement: 标签列表
标签管理页 SHALL 展示用户所有标签，每个标签显示名称、使用计数。

#### Scenario: 标签列表展示
- **WHEN** 用户进入标签管理页
- **THEN** 显示所有标签，按创建时间排序

### Requirement: 新增标签
用户 SHALL 可以创建新标签。

#### Scenario: 新增标签
- **WHEN** 用户输入标签名称并确认
- **THEN** 新标签添加到 tags 集合，列表刷新

### Requirement: 编辑标签名称
用户 SHALL 可以修改标签名称，修改后自动同步已关联图片集的 tagNames。

#### Scenario: 修改标签名称
- **WHEN** 用户将标签"旅行"改为"旅途"
- **THEN** tags 集合中该标签 name 更新，所有引用该标签的 image_collections 中 tagNames 同步更新

### Requirement: 删除标签
用户 SHALL 可以删除标签。

#### Scenario: 删除标签
- **WHEN** 用户删除标签"旅行"
- **THEN** 标签从 tags 集合删除，已关联图片集的 tagIds 和 tagNames 不自动清理