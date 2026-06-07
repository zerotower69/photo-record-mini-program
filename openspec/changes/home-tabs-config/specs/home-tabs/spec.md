## ADDED Requirements

### Requirement: 分组 tabs 展示
首页顶部 SHALL 显示横向可滚动的分组 tabs，"全部" tab 固定为第一项，其余为已配置的分组 tabs。

#### Scenario: 默认展示
- **WHEN** 用户首次进入首页且未手动配置 tabs
- **THEN** 显示"全部"tab + 创建时间最早的 4 个分组作为 tabs

#### Scenario: 手动配置后展示
- **WHEN** 用户在设置页配置了 tabs 后进入首页
- **THEN** 按配置的顺序显示 tabs

#### Scenario: 分组不足 4 个
- **WHEN** 用户分组数量少于 4 个
- **THEN** 显示"全部" + 所有可用分组，不显示空 tab

### Requirement: Tab 点击切换
点击 tab SHALL 切换当前选中的分组筛选，同时保持已选的标签筛选。

#### Scenario: 点击分组 tab
- **WHEN** 用户点击"旅行" tab
- **THEN** "旅行" tab 高亮，瀑布流只显示该分组的图片集，标签筛选保留

#### Scenario: 点击"全部" tab
- **WHEN** 用户点击"全部" tab
- **THEN** 所有 tab 取消高亮（仅"全部"高亮），瀑布流显示所有图片集

### Requirement: 与标签筛选共存
分组 tabs SHALL 为一级过滤，标签筛选为二级过滤，两者同时生效。

#### Scenario: tabs + 标签同时筛选
- **WHEN** 用户选择"旅行" tab 并选择"徒步"标签
- **THEN** 瀑布流显示同时属于"旅行"分组和"徒步"标签的图片集

#### Scenario: 切换 tab 保留标签
- **WHEN** 用户已选择标签"徒步"，然后切换 tab 从"旅行"到"美食"
- **THEN** 标签筛选"徒步"保持不变，分组筛选切换为"美食"
