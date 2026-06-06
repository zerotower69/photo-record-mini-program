## Why

帧思小程序需要一套统一的设计语言和主题体系来支撑所有页面开发。当前项目基于 TDesign 模板，使用零散的 LESS 变量，缺乏系统化的主题 Token 和风格定义。同时需要清理模板页面、调整 Tab 结构，为后续所有功能页面建立基础设施。

## What Changes

- **BREAKING**: 建立 `styles/` 主题 Token 体系（LESS 变量 + CSS 变量双层架构），替换现有零散的 `variable.less`
- **BREAKING**: Tab 结构从「首页/消息/我的」改为「首页/故事集/我的」
- **BREAKING**: 删除模板页面：login, loginCode, dataCenter, message, chat
- **BREAKING**: 删除 mock/ 目录，移除 app.js 中 mock 和 WebSocket 代码
- 新增薄荷绿清新风格主题（#5CB8A5 主色），CSS 变量前缀 `--gb-*`
- 新增主题切换工具 `utils/theme.js`，预留暗色主题扩展能力
- 新增云开发初始化工具 `utils/cloud.js`
- 更新 `project.config.json` 添加云函数根目录配置
- 更新 `custom-tab-bar` 适配新 Tab 结构

## Capabilities

### New Capabilities

- `theme-system`: LESS Token 体系 + CSS 变量主题系统，支持运行时主题切换，包含色板、间距、字体、圆角、阴影、动效等完整设计 Token，以及 themed/layout/text 通用 mixin
- `app-shell`: 应用骨架，包括 Tab 结构（首页/故事集/我的）、全局样式 reset、云开发初始化、主题切换入口

### Modified Capabilities

（无，所有能力均为新建）

## Impact

- `variable.less` — 升级为聚合入口，引入 styles/theme.less
- `app.less` — 引入 styles/global.less
- `app.json` — 修改 tabBar.list 和 pages 配置
- `app.js` — 移除 mock/WebSocket 初始化，添加云开发和主题初始化
- `custom-tab-bar/*` — 重写适配新 Tab
- `project.config.json` — 添加 cloudfunctionRoot
- 删除：`pages/login/`, `pages/loginCode/`, `pages/dataCenter/`, `pages/message/`, `pages/chat/`, `mock/`
- 删除：`config.js` 中 mock 相关配置