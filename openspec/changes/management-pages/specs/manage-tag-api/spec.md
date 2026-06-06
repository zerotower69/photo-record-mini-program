## ADDED Requirements

### Requirement: 标签增删改
云函数 `manageTag` SHALL 支持标签的创建、更新和删除操作，通过 `action` 参数区分。

#### Scenario: 创建标签
- **WHEN** 调用 `manageTag({ action: "create", name: "旅行" })`
- **THEN** tags 集合新增一条记录

#### Scenario: 更新标签名称并同步
- **WHEN** 调用 `manageTag({ action: "update", tagId: "xxx", name: "旅途" })`
- **THEN** 标签名称更新，所有引用该标签的 image_collections 中 tagNames 数组对应位置同步更新

#### Scenario: 删除标签
- **WHEN** 调用 `manageTag({ action: "delete", tagId: "xxx" })`
- **THEN** 标签从 tags 集合删除

### Requirement: 名称唯一性
同一用户下标签名称 SHALL 唯一。

#### Scenario: 重复名称
- **WHEN** 创建标签时名称已存在
- **THEN** 返回错误 `{ errCode: 1, errMsg: "标签名称已存在" }`