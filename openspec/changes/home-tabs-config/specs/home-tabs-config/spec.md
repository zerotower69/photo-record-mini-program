## ADDED Requirements

### Requirement: 配置列表展示
设置页 SHALL 显示"首页标签"配置区，列表展示当前配置的 tabs，第一项"全部"标记为固定项。

#### Scenario: 配置列表
- **WHEN** 用户打开设置页
- **THEN** 显示"首页标签"区域，第一行"全部"带锁定图标且不可拖拽/删除，后续行显示已选分组名称和删除按钮

#### Scenario: 空配置（仅"全部"）
- **WHEN** 用户移除了所有分组 tab
- **THEN** 配置列表仅显示"全部"一行，下方显示"添加分组"按钮

### Requirement: 长按拖拽排序
用户 SHALL 可以长按非"全部"项 500ms 进入拖拽模式，拖动到目标位置松手完成排序。

#### Scenario: 进入拖拽模式
- **WHEN** 用户长按"旅行"项 500ms
- **THEN** 触发振动反馈，"旅行"项视觉提升（translateY + z-index + scale(1.05) + box-shadow），进入拖拽状态

#### Scenario: 拖动交换位置
- **WHEN** 用户在拖拽模式下将"旅行"越过"美食"的中线
- **THEN** "旅行"和"美食"交换位置，列表实时更新

#### Scenario: 松手落位
- **WHEN** 用户松开手指结束拖拽
- **THEN** 拖拽项动画归位到最终位置，store 更新配置并持久化

#### Scenario: "全部"不可拖拽
- **WHEN** 用户长按"全部"项
- **THEN** 不触发拖拽，无反馈

### Requirement: 删除分组 tab
用户 SHALL 可以点击删除按钮移除一个分组 tab。

#### Scenario: 删除 tab
- **WHEN** 用户点击"旅行"的删除按钮
- **THEN** "旅行"从配置列表中移除，store 更新

### Requirement: 添加分组 tab
用户 SHALL 可以通过"添加分组"按钮选择分组加入 tabs，最多 6 个分组。

#### Scenario: 添加分组
- **WHEN** 用户点击"添加分组"并在弹窗中选择"2024回忆"
- **THEN** "2024回忆"追加到列表末尾，store 更新

#### Scenario: 达到上限
- **WHEN** 已配置 6 个分组 tab 后点击"添加分组"
- **THEN** 弹窗中已选中的分组置灰不可再选，或提示"最多6个分组"

### Requirement: 首次默认配置
系统 SHALL 在用户首次使用（storage 为空）时自动取创建时间最早的 4 个分组作为默认 tabs。

#### Scenario: 首次默认
- **WHEN** 用户首次使用应用且从未配置过 tabs
- **THEN** homeTabs 自动填充为 ["全部"] + 最早的 4 个分组

#### Scenario: 用户手动配置后
- **WHEN** 用户在设置页做过任何 tab 操作（增/删/排序）后
- **THEN** 标记 `homeTabsConfigured: true`，不再自动取默认分组
