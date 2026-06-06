## 1. 云函数

- [ ] 1.1 创建 `cloudfunctions/publishCollection/index.js`：参数校验、查询 tagNames/groupName、写入 image_collections
- [ ] 1.2 创建 `cloudfunctions/publishCollection/package.json`
- [ ] 1.3 创建 `cloudfunctions/updateCollection/index.js`：更新 title/tagIds/groupId，同步冗余字段
- [ ] 1.4 创建 `cloudfunctions/updateCollection/package.json`

## 2. 组件

- [ ] 2.1 创建 `components/tag-selector/index.json`
- [ ] 2.2 创建 `components/tag-selector/index.wxml`：标签列表 + 多选 + 新建输入
- [ ] 2.3 创建 `components/tag-selector/index.js`：标签加载、选中/取消、新建逻辑
- [ ] 2.4 创建 `components/tag-selector/index.less`：标签样式（使用 CSS 变量）

## 3. 发布页

- [ ] 3.1 重写 `pages/publish/index.json`：引入 tag-selector 组件
- [ ] 3.2 重写 `pages/publish/index.wxml`：图片选择区 + 标题输入 + 标签选择 + 分组选择 + 发布按钮
- [ ] 3.3 重写 `pages/publish/index.js`：图片选择、上传云存储、表单校验、发布流程
- [ ] 3.4 重写 `pages/publish/index.less`：发布页样式（使用 CSS 变量）

## 4. 验证

- [ ] 4.1 图片选择 1-9 张正常，预览可删除
- [ ] 4.2 图片上传云存储成功，获取 fileID
- [ ] 4.3 标题为空时发布被拦截
- [ ] 4.4 标签多选和新建功能正常
- [ ] 4.5 分组单选功能正常
- [ ] 4.6 发布成功后跳转首页并显示提示
- [ ] 4.7 云函数 publishCollection 冗余字段正确填充