// ========================================
// LESS 预处理脚本
// 在微信开发者工具编译每个 LESS 文件之前执行
// 用途：自动注入主题 import、动态生成 token 等
// ========================================

/**
 * @param {object} options
 * @param {string} options.content - LESS 文件原始内容
 * @param {string} options.path   - 文件路径（相对于项目根目录）
 * @returns {string} 处理后的 LESS 内容
 */
function preprocess({ content, path }) {
  // === 规则 1: 页面/组件 LESS 自动注入主题 ===
  // 如果页面或组件使用了 .themed() 混入但未 import theme.less/variable.less，自动注入
  const hasThemed = content.includes('.themed(');
  const hasThemeImport = /@import\s+['"].*theme\.less['"]/.test(content);
  const hasVariableImport = /@import\s+['"].*variable\.less['"]/.test(content);

  if (hasThemed && !hasThemeImport && !hasVariableImport) {
    const depth = (path.match(/\//g) || []).length;
    const relativePrefix = '../'.repeat(depth) || './';
    content = `@import '${relativePrefix}styles/theme.less';\n${content}`;
  }

  // === 规则 2: 移除调试用的测试变量 ===
  // 防止类似 --td-brand-color: navy; 的测试代码残留
  // 匹配值不是 hex 色值也不是 var() 引用的 --td-brand-color 声明
  content = content.replace(/--td-brand-color:\s*(?!\s*(?:#|var\())[^;]+;(\s*\/\/.*)?/g, '');

  // === 规则 3: 动态替换占位符（可选） ===
  // 在 LESS 中写 %BRAND_COLOR% 会被替换为实际色值
  content = content.replace(/%BRAND_COLOR%/g, '#5CB8A5');
  content = content.replace(/%BRAND_LIGHT%/g, '#7EC9B8');
  content = content.replace(/%BRAND_DARK%/g, '#4A9A8B');

  return content;
}

module.exports = preprocess;