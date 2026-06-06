## ADDED Requirements

### Requirement: 获取图片集详情
云函数 `getCollectionDetail` SHALL 查询指定图片集及其所有关联故事。

#### Scenario: 获取详情成功
- **WHEN** 调用 `getCollectionDetail({ collectionId: "xxx" })`
- **THEN** 返回图片集完整信息和关联的所有故事（按 createTime 排序）

#### Scenario: 图片集不存在
- **WHEN** 调用 `getCollectionDetail({ collectionId: "不存在的ID" })`
- **THEN** 返回错误 `{ errCode: 1, errMsg: "图片集不存在" }`