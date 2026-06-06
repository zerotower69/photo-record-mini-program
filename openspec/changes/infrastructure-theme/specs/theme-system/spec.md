## ADDED Requirements

### Requirement: Design Token 色板定义
系统 SHALL 在 `styles/tokens/colors.less` 中定义完整的色板，包括品牌色（薄荷绿 #5CB8A5）、文字色、背景色、边框色、语义色，每个颜色同时提供 LESS 变量和 CSS 变量。

#### Scenario: 品牌色可用
- **WHEN** 任意 LESS 文件引入 `@import '../../styles/tokens/colors.less'`
- **THEN** 可以使用 `@brand` 变量和 `var(--gb-brand)` CSS 变量

#### Scenario: CSS 变量在 page 上定义
- **WHEN** 页面加载完成
- **THEN** `page` 元素上存在 `--gb-brand`、`--gb-bg-primary`、`--gb-text-primary` 等 CSS 变量

### Requirement: 间距 Token 体系
系统 SHALL 在 `styles/tokens/spacing.less` 中定义 5 级间距：xs(8rpx)、sm(16rpx)、md(24rpx)、lg(32rpx)、xl(48rpx)，同时提供 LESS 变量和 CSS 变量。

#### Scenario: 组件使用间距变量
- **WHEN** 组件 LESS 文件使用 `padding: var(--gb-space-md)`
- **THEN** 渲染后 padding 为 24rpx

### Requirement: 字体 Token 体系
系统 SHALL 在 `styles/tokens/typography.less` 中定义 6 级字号：xs(20rpx) 到 xxl(44rpx)，同时提供 LESS 变量和 CSS 变量。

#### Scenario: 标题使用大字号
- **WHEN** 卡片标题使用 `font-size: var(--gb-font-lg)`
- **THEN** 渲染后字号为 32rpx

### Requirement: 圆角 Token 体系
系统 SHALL 在 `styles/tokens/radius.less` 中定义 3 级圆角：sm(8rpx)、md(16rpx)、lg(24rpx)，以及 round(50%)。

#### Scenario: 卡片使用中等圆角
- **WHEN** 瀑布流卡片使用 `border-radius: var(--gb-radius-md)`
- **THEN** 渲染后圆角为 16rpx

### Requirement: 阴影 Token 体系
系统 SHALL 在 `styles/tokens/shadow.less` 中定义卡片阴影和浮动阴影，使用薄荷绿色调。

#### Scenario: 卡片有微阴影
- **WHEN** 瀑布流卡片渲染
- **THEN** 卡片有 `box-shadow: 0 2rpx 12rpx rgba(92, 184, 165, 0.08)`

### Requirement: themed Mixin
系统 SHALL 提供 `.themed(@property, @css-var, @fallback)` mixin，同时输出 LESS 静态值作为回退和 CSS 变量作为运行时值。

#### Scenario: 使用 themed mixin 设置背景色
- **WHEN** 组件使用 `.themed(background-color, --gb-bg-secondary, @bg-secondary)`
- **THEN** 编译后生成 `background-color: #FFFFFF; background-color: var(--gb-bg-secondary, #FFFFFF)`

### Requirement: layout Mixin
系统 SHALL 提供 `.flex-center()`, `.flex-between()`, `.flex-column()` 等常用布局 mixin。

#### Scenario: 使用 flex-center 居中
- **WHEN** 组件使用 `.flex-center()`
- **THEN** 编译后生成 `display: flex; align-items: center; justify-content: center`

### Requirement: text Mixin
系统 SHALL 提供 `.text-ellipsis()`, `.text-clamp(@lines)` 等文本截断 mixin。

#### Scenario: 单行文本省略
- **WHEN** 标题使用 `.text-ellipsis()`
- **THEN** 编译后生成 `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`

### Requirement: 薄荷绿主题
系统 SHALL 在 `styles/themes/light.less` 中定义默认的薄荷绿主题，所有 CSS 变量定义在 `page` 选择器上。

#### Scenario: 默认主题生效
- **WHEN** 应用首次加载
- **THEN** 所有 CSS 变量使用薄荷绿主题值（主色 #5CB8A5，背景 #F5F9F7）

### Requirement: 暗色主题预留
系统 SHALL 在 `styles/themes/dark.less` 中预留暗色主题文件，通过 `page[data-theme='dark']` 选择器覆盖 CSS 变量。

#### Scenario: 切换到暗色主题
- **WHEN** 调用 `utils/theme.js` 的 `setTheme('dark')` 并设置 page 的 `data-theme="dark"`
- **THEN** 所有 CSS 变量切换到暗色主题值

### Requirement: 全局样式
系统 SHALL 在 `styles/global.less` 中提供全局样式 reset，包括 box-sizing 设置、基础字体、page 背景色等。

#### Scenario: 全局样式生效
- **WHEN** 应用启动
- **THEN** 所有元素的 `box-sizing` 为 `border-box`，page 背景色为 `var(--gb-bg-primary)`

### Requirement: 主题切换工具
`utils/theme.js` SHALL 提供 `getTheme()`, `setTheme(theme)`, `applyTheme(theme)` 三个方法，通过 wx.getStorageSync/setStorageSync 持久化主题设置。

#### Scenario: 设置并获取主题
- **WHEN** 调用 `setTheme('dark')` 后调用 `getTheme()`
- **THEN** 返回 `'dark'`