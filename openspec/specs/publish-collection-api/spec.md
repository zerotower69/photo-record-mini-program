# publish-collection-api Specification

## Purpose
TBD - created by archiving change publish-collection. Update Purpose after archive.
## Requirements
### Requirement: 发布图片集
云函数 `publishCollection` SHALL 接收 title、images（fileID 数组）、tagIds、groupId，写入 image_collections 集合。

#### Scenario: 发布成功
- **WHEN** 调用 `publishCollection({ title: "夏日旅行", images: [...], tagIds: [...], groupId: "xxx" })`
- **THEN** image_collections 新增一条记录，包含 title、images、tagIds、tagNames、groupId、groupName、createTime

#### Scenario: 参数校验
- **WHEN** 调用时缺少 title 或 images 为空
- **THEN** 返回错误 `{ errCode: 1, errMsg: "参数不完整" }`

### Requirement: 冗余字段填充
发布时 SHALL 自动查询 tagIds 对应的标签名填充 tagNames，查询 groupId 对应的分组名填充 groupName。

#### Scenario: 冗余字段自动填充
- **WHEN** 发布图片集，tagIds 为 ["id1", "id2"]，groupId 为 "gid1"
- **THEN** 写入的 tagNames 自动填充为对应标签名称数组，groupName 自动填充为对应分组名称

