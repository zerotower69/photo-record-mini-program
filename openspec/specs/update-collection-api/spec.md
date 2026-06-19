# update-collection-api Specification

## Purpose
TBD - created by archiving change publish-collection. Update Purpose after archive.
## Requirements
### Requirement: 更新图片集
云函数 `updateCollection` SHALL 更新图片集的 title、tagIds、groupId 字段，并同步更新 tagNames 和 groupName 冗余字段。

#### Scenario: 更新标题
- **WHEN** 调用 `updateCollection({ collectionId: "xxx", title: "新标题" })`
- **THEN** 对应图片集的 title 更新为"新标题"

#### Scenario: 更新标签
- **WHEN** 调用 `updateCollection({ collectionId: "xxx", tagIds: ["newId"] })`
- **THEN** tagIds 更新，tagNames 同步更新为对应标签名称

#### Scenario: 更新分组
- **WHEN** 调用 `updateCollection({ collectionId: "xxx", groupId: "newGroupId" })`
- **THEN** groupId 和 groupName 同步更新

