## 1. 清理模板代码

- [ ] 1.1 删除 `pages/login/` 目录
- [ ] 1.2 删除 `pages/loginCode/` 目录
- [ ] 1.3 删除 `pages/dataCenter/` 目录
- [ ] 1.4 删除 `pages/message/` 目录
- [ ] 1.5 删除 `pages/chat/` 目录
- [ ] 1.6 删除 `mock/` 目录
- [ ] 1.7 更新 `app.js`：移除 mock 初始化、WebSocket 连接代码，添加云开发和主题初始化
- [ ] 1.8 更新 `config.js`：移除 `isMock`/`baseUrl`，添加 `cloudEnv` 配置

## 2. 样式 Token 体系

- [ ] 2.1 创建 `styles/tokens/colors.less`：色板定义（品牌色、文字色、背景色、边框色、语义色）
- [ ] 2.2 创建 `styles/tokens/spacing.less`：5 级间距（8/16/24/32/48rpx）
- [ ] 2.3 创建 `styles/tokens/typography.less`：6 级字号（20/24/28/32/36/44rpx）
- [ ] 2.4 创建 `styles/tokens/radius.less`：3 级圆角 + round
- [ ] 2.5 创建 `styles/tokens/shadow.less`：卡片阴影 + 浮动阴影
- [ ] 2.6 创建 `styles/mixins/themed.less`：`.themed()` mixin（LESS 静态值 + CSS 变量）
- [ ] 2.7 创建 `styles/mixins/layout.less`：`.flex-center()`, `.flex-between()`, `.flex-column()`
- [ ] 2.8 创建 `styles/mixins/text.less`：`.text-ellipsis()`, `.text-clamp(@lines)`
- [ ] 2.9 创建 `styles/themes/light.less`：薄荷绿主题 CSS 变量定义
- [ ] 2.10 创建 `styles/themes/dark.less`：暗色主题预留文件（CSS 变量覆盖）
- [ ] 2.11 创建 `styles/theme.less`：聚合所有 token 和 mixin 的入口文件
- [ ] 2.12 创建 `styles/global.less`：全局样式（reset、page 基础样式）
- [ ] 2.13 升级 `variable.less`：改为聚合入口，引入 `styles/theme.less`

## 3. App 配置更新

- [ ] 3.1 更新 `app.json`：修改 tabBar.list 为 home/stories/my，更新 pages 和 subpackages 配置
- [ ] 3.2 更新 `app.less`：引入 `styles/global.less`
- [ ] 3.3 更新 `project.config.json`：添加 `cloudfunctionRoot` 配置

## 4. 组件更新

- [ ] 4.1 重写 `custom-tab-bar/index.wxml`：3 个 tab（首页/故事集/我的）
- [ ] 4.2 重写 `custom-tab-bar/index.js`：适配新 tab 切换逻辑
- [ ] 4.3 重写 `custom-tab-bar/index.less`：使用主题 CSS 变量
- [ ] 4.4 更新 `custom-tab-bar/index.json`：确保组件引用正确

## 5. 工具函数

- [ ] 5.1 创建 `utils/theme.js`：`getTheme()`, `setTheme(theme)`, `applyTheme(theme)` 方法
- [ ] 5.2 创建 `utils/cloud.js`：`wx.cloud.init()` 初始化逻辑
- [ ] 5.3 创建 `cloudfunctions/` 根目录（空目录，后续 change 填充）

## 6. 验证

- [ ] 6.1 微信开发者工具编译通过，无 LESS 编译错误
- [ ] 6.2 页面加载后 CSS 变量在 page 元素上生效
- [ ] 6.3 Tab 切换正常，3 个 Tab 均能正确渲染
- [ ] 6.4 云开发初始化无报错
- [ ] 6.5 主题切换（setTheme + applyTheme）CSS 变量正确切换