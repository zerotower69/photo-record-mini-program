## Context

当前项目基于 TDesign Miniprogram Starter，使用简单的 LESS 变量（`variable.less`），没有系统化的设计 Token 体系。页面样式直接使用硬编码颜色值和间距，无法支持主题切换。项目包含大量模板页面需要清理。

## Goals / Non-Goals

**Goals:**
- 建立完整的 LESS 设计 Token 体系，覆盖色板、间距、字体、圆角、阴影
- 使用 CSS 变量实现运行时主题切换（亮色 → 暗色）
- 提供 themed/layout/text 通用 mixin 简化组件样式编写
- 清理模板页面，调整 Tab 结构为 首页/故事集/我的
- 初始化云开发环境配置

**Non-Goals:**
- 不实现暗色主题的具体视觉设计（仅预留文件和切换机制）
- 不修改 TDesign 组件库的内部样式
- 不涉及具体业务页面的开发

## Decisions

### 1. 双层变量架构：LESS 变量 + CSS 变量

**选择**: 每个设计 Token 同时有 LESS 编译时变量和 CSS 运行时变量。

**原因**:
- LESS 变量用于 mixin 中的计算和默认值
- CSS 变量用于运行时主题切换（`page[data-theme='dark']` 覆盖）
- 两者共存，CSS 变量优先级高于 LESS 静态值

**替代方案**: 纯 CSS 变量 — 放弃了 LESS 的计算能力（如 `darken()`, `lighten()`）；纯 LESS 变量 — 无法运行时切换主题。

### 2. CSS 变量命名前缀 `--gb-`

**选择**: 使用 `--gb-` 作为所有自定义属性的前缀。

**原因**: 避免与 TDesign 组件的 CSS 变量冲突，保持命名空间隔离。

### 3. themed mixin 策略

**选择**: `.themed(@property, @css-var, @fallback)` 同时输出静态值和 CSS 变量。

```less
.themed(@property, @css-var, @fallback) {
  @{property}: @fallback;
  @{property}: var(@css-var, @fallback);
}
```

**原因**: 兼容不支持 CSS 变量的旧版微信基础库，CSS 变量生效时自动覆盖静态值。

### 4. 主题切换机制

**选择**: 通过 `<page data-theme="{{theme}}">` 属性选择器覆盖 CSS 变量。

**原因**: 微信小程序不支持直接操作 DOM，无法给 `<html>` 添加 class。通过 page 的 data 属性 + WXML 数据绑定实现主题切换。

### 5. 目录结构

**选择**: `styles/` 作为独立目录，与 `pages/`、`components/` 平级。

**原因**: 样式体系是全局资源，不应放在任何特定页面下。独立目录便于维护和未来扩展。

## Risks / Trade-offs

- **CSS 变量兼容性**: 微信基础库 2.9.0+ 支持 CSS 变量，当前项目 libVersion 3.7.8 完全兼容。风险低。
- **LESS 语法与 CSS 变量共存**: 部分 LESS 编译器可能将 `var()` 视为语法错误，需确保微信开发者工具的 LESS 编译器能正确处理。已确认微信开发者工具的 less 编译插件支持。
- **模板页面删除**: 确认 login/loginCode/dataCenter/message/chat 页面不在任何地方被引用。需检查 app.json 中 pages 和 subpackages 配置。

## Open Questions

（无）