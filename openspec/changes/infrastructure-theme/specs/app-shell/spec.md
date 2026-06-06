## ADDED Requirements

### Requirement: Tab 结构
应用 SHALL 使用 3 个 Tab：首页（pages/home/index）、故事集（pages/stories/index）、我的（pages/my/index），通过 custom-tab-bar 实现。

#### Scenario: Tab 切换正常
- **WHEN** 用户点击底部 Tab 栏的「故事集」
- **THEN** 页面切换到故事集列表页，Tab 高亮状态更新

#### Scenario: Tab 图标正确
- **WHEN** 应用加载完成
- **THEN** 底部 Tab 栏显示 home、book、user 三个图标及其文字

### Requirement: 页面注册
`app.json` SHALL 在主包中注册 home/stories/my 三个页面，并在 subpackages 中注册 publish/collection/story/tags/groups/search/setting 等分包页面。

#### Scenario: 所有页面可正常跳转
- **WHEN** 调用 `wx.navigateTo({ url: '/pages/publish/index' })`
- **THEN** 成功跳转到发布页面

### Requirement: 模板页面清理
系统 SHALL 删除以下模板页面：pages/login/、pages/loginCode/、pages/dataCenter/、pages/message/、pages/chat/，以及 mock/ 目录。

#### Scenario: 模板页面不可访问
- **WHEN** 尝试访问已删除的模板页面路径
- **THEN** 微信小程序框架返回页面不存在错误

### Requirement: 云开发初始化
`utils/cloud.js` SHALL 在应用启动时调用 `wx.cloud.init()` 初始化云开发环境，环境 ID 通过配置文件读取。

#### Scenario: 云开发初始化成功
- **WHEN** 应用启动
- **THEN** `wx.cloud` 对象可用，可以调用云函数和云数据库

### Requirement: 项目配置
`project.config.json` SHALL 配置 `cloudfunctionRoot` 指向云函数目录，保持 `useCompilerPlugins: ["less"]` 不变。

#### Scenario: 云函数目录配置正确
- **WHEN** 查看 project.config.json
- **THEN** `cloudfunctionRoot` 字段存在且指向正确的云函数目录

### Requirement: 应用入口清理
`app.js` SHALL 移除 mock 数据初始化（`import Mock from './mock/index'`）和 WebSocket 连接代码，保留更新管理器，添加云开发初始化和主题初始化。

#### Scenario: 应用启动无 mock 依赖
- **WHEN** 应用启动
- **THEN** 不再加载 mock 数据，所有数据请求走云函数

### Requirement: 配置清理
`config.js` SHALL 移除 `isMock` 和 `baseUrl` 配置，改为云开发相关配置（环境 ID 等）。

#### Scenario: 配置文件包含云开发配置
- **WHEN** 查看 config.js
- **THEN** 包含 `cloudEnv` 配置项，不包含 `isMock` 配置项