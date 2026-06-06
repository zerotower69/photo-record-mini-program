## ADDED Requirements

### Requirement: 分组增删改
云函数 `manageGroup` SHALL 支持分组的创建、更新和删除操作，通过 `action` 参数区分。

#### Scenario: 创建分组
- **WHEN** 调用 `manageGroup({ action: "create", name: "2024年旅行", description: "..." })`
- **THEN** groups 集合新增一条记录

#### Scenario: 更新分组名称并同步
- **WHEN** 调用 `manageGroup({ action: "update", groupId: "xxx", name: "2024年度旅行" })`
- **THEN** 分组名称更新，所有引用该分组的 image_collections 中 groupName 同步更新

#### Scenario: 删除分组
- **WHEN** 调用 `manageGroup({ action: "delete", groupId: "xxx" })`
- **THEN** 分组从 groups 集合删除

### Requirement: 名称唯一性
同一用户下分组名称 SHALL 唯一。

#### Scenario: 重复名称
- **WHEN** 创建分组时名称已存在
- **THEN** 返回错误 `{ errCode: 1, errMsg: "分组名称已存在" }`