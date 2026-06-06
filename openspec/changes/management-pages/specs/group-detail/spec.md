## ADDED Requirements

### Requirement: 分组详情展示
分组详情页 SHALL 展示该分组的名称、描述，以及该分组下的所有图片集瀑布流。

#### Scenario: 分组详情加载
- **WHEN** 用户进入分组详情页
- **THEN** 顶部显示分组名称和描述，下方显示该分组图片集的瀑布流

#### Scenario: 分组无图片集
- **WHEN** 分组下没有图片集
- **THEN** 显示空状态提示