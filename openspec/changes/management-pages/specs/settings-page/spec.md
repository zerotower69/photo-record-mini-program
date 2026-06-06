## ADDED Requirements

### Requirement: 主题切换
设置页 SHALL 提供主题切换选项（亮色/暗色）。

#### Scenario: 切换到暗色主题
- **WHEN** 用户选择暗色主题
- **THEN** 调用 utils/theme.js 的 setTheme('dark')，页面 CSS 变量切换到暗色值

### Requirement: 关于信息
设置页 SHALL 显示应用版本号和关于信息。

#### Scenario: 关于信息
- **WHEN** 用户查看设置页
- **THEN** 显示应用名称「帧思」和版本号