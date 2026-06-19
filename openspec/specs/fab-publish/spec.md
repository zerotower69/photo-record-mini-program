# fab-publish Specification

## Purpose
TBD - created by archiving change home-waterfall. Update Purpose after archive.
## Requirements
### Requirement: 悬浮发布按钮
首页右下角 SHALL 显示一个圆形悬浮按钮（FAB），点击跳转到发布页面。

#### Scenario: FAB 按钮位置
- **WHEN** 首页渲染完成
- **THEN** 右下角显示圆形按钮，位置为 `position: fixed; bottom: 200rpx; right: 32rpx`

#### Scenario: 点击 FAB 跳转
- **WHEN** 用户点击 FAB 按钮
- **THEN** 导航到 `pages/publish/index`

### Requirement: 按钮样式
FAB 按钮 SHALL 使用薄荷绿主题色，内含加号图标，有轻微阴影。

#### Scenario: FAB 按钮外观
- **WHEN** 首页渲染完成
- **THEN** 按钮背景色为 `var(--gb-brand)`，图标为白色加号，有 `var(--gb-shadow-float)` 阴影

