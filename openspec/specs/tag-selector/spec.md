# tag-selector Specification

## Purpose
TBD - created by archiving change publish-collection. Update Purpose after archive.
## Requirements
### Requirement: 标签列表展示
标签选择器 SHALL 展示用户所有标签，支持多选。

#### Scenario: 标签列表加载
- **WHEN** 标签选择器打开
- **THEN** 显示所有已有标签，每个标签可点击选中/取消

### Requirement: 新建标签
标签选择器 SHALL 支持输入新标签名称并创建。

#### Scenario: 创建新标签
- **WHEN** 用户输入新标签名称并确认
- **THEN** 新标签添加到数据库并自动选中

### Requirement: 已选标签展示
已选中的标签 SHALL 在发布页以标签形式展示，可点击删除。

#### Scenario: 已选标签显示
- **WHEN** 用户选择了 3 个标签
- **THEN** 发布页显示 3 个标签，每个标签有删除按钮

