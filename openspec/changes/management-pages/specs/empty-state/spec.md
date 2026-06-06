## ADDED Requirements

### Requirement: 空状态展示
empty-state 组件 SHALL 显示图标、标题文字和描述文字，支持可选的操作按钮。

#### Scenario: 无操作按钮的空状态
- **WHEN** 传入 icon="📭", title="暂无内容", description="还没有添加任何内容"
- **THEN** 显示图标、标题和描述文字

#### Scenario: 带操作按钮的空状态
- **WHEN** 传入 actionText="去发布", 并绑定 action 事件
- **THEN** 显示操作按钮，点击触发 action 事件