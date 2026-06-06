## ADDED Requirements

### Requirement: 分组列表
分组管理页 SHALL 展示用户所有分组，每个分组显示名称、描述预览。

#### Scenario: 分组列表展示
- **WHEN** 用户进入分组管理页
- **THEN** 显示所有分组，按创建时间排序

### Requirement: 新增分组
用户 SHALL 可以创建新分组（名称 + 可选描述）。

#### Scenario: 新增分组
- **WHEN** 用户输入分组名称和描述并确认
- **THEN** 新分组添加到 groups 集合

### Requirement: 编辑分组
用户 SHALL 可以修改分组名称，修改后自动同步已关联图片集的 groupName。

#### Scenario: 修改分组名称
- **WHEN** 用户将分组"2024年旅行"改为"2024年度旅行"
- **THEN** groups 集合中该分组 name 更新，所有引用该分组的 image_collections 中 groupName 同步更新

### Requirement: 删除分组
用户 SHALL 可以删除分组。

#### Scenario: 删除分组
- **WHEN** 用户删除分组
- **THEN** 分组从 groups 集合删除

### Requirement: 点击进入详情
点击分组 SHALL 跳转到分组详情页。

#### Scenario: 查看分组详情
- **WHEN** 用户点击一个分组
- **THEN** 跳转到分组详情页，显示该分组下的所有图片集