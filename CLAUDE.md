# 帧思 (Good Body) - 微信小程序

基于微信云开发的图片集管理小程序，薄荷绿清新风格，双列瀑布流展示。

## 技术栈

- **框架**: 原生微信小程序 + 微信云开发
- **组件库**: TDesign Miniprogram v1.11.2
- **样式**: LESS + CSS 变量（`--gb-*` 前缀），支持多主题切换
- **AI**: 云函数 + OpenAI GPT-4o 多模态 API
- **基础库**: 3.7.8

## 主题体系

所有样式使用 CSS 变量，定义在 `styles/themes/light.less`：

```less
// 使用模式
.card {
  .themed(background-color, --gb-bg-secondary, @bg-secondary);
  .themed(border-radius, --gb-radius-md, 16rpx);
  padding: var(--gb-space-md);
}
```

- LESS 编译时变量（`@brand`, `@bg-primary` 等）定义在 `styles/tokens/colors.less`
- CSS 运行时变量（`--gb-brand`, `--gb-bg-primary` 等）定义在 `styles/themes/light.less`
- `variable.less` 为聚合入口，引入 `styles/theme.less`
- 主题切换通过 `page[data-theme='dark']` 覆盖 CSS 变量，工具函数在 `utils/theme.js`

## 目录结构

```
├── styles/           # LESS 主题体系
├── pages/            # 页面（每个页面 4 文件: wxml/js/less/json）
├── components/       # 组件（每个组件 4 文件）
├── cloudfunctions/   # 云函数
├── utils/            # 工具函数
└── openspec/         # OpenSpec 变更管理
```

## OpenSpec 工作流

每个 change 使用 **4 个 subagent** 并行/顺序执行：

| Subagent | 职责 |
|----------|------|
| **实现** | 编写页面 WXML/JS/LESS/JSON、组件代码 |
| **云函数** | 编写该 change 对应的云函数（Node.js），包括数据库操作、API 调用、错误处理 |
| **测试** | 编写测试用例（mock 云函数调用），验证页面交互逻辑、边界条件、异常处理 |
| **Review** | 审查代码质量、LESS 变量使用规范、组件复用性、错误处理、性能问题 |

对于无云函数的 change（如 infrastructure-theme），仅使用 3 个 subagent（实现/测试/review）。

## 数据库（微信云开发）

所有集合权限：`doc._openid == auth.openid`

| 集合 | 用途 |
|------|------|
| `image_collections` | 图片集（title/images/tagIds/groupIds/introStoryId/stories） |
| `stories` | 故事（imageCollectionId/title/content/isIntro） |
| `tags` | 标签（name，用户下唯一） |
| `groups` | 分组（name，用户下唯一） |

## 代码规范

- 页面/组件名使用 kebab-case
- LESS 中禁止硬编码颜色值，一律使用 CSS 变量或 LESS 变量
- 云函数使用 `async/await`，统一错误返回格式 `{ code, msg, data }`（code: 0 成功，-1 系统错误，1 参数错误，2+ 业务错误）
- WXML 模板保持简洁，复杂逻辑放在 JS 中处理
- 组件需提供 `properties` 类型声明和默认值
- **JSON `usingComponents` 中禁止使用 `~/` 路径别名**：`resolveAlias` 仅在 JS `require`/`import` 中生效，组件引用必须使用相对路径（如 `../../components/xxx/index`），TDesign 组件使用 `tdesign-miniprogram/xxx/xxx`