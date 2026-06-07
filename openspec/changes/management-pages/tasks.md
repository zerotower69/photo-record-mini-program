## 1. 云函数

- [x] 1.1 创建 `cloudfunctions/manageTag/index.js`：action 分发（create/update/delete），改名时批量更新 image_collections
- [x] 1.2 创建 `cloudfunctions/manageTag/package.json`
- [x] 1.3 创建 `cloudfunctions/manageGroup/index.js`：action 分发，改名时批量更新 image_collections
- [x] 1.4 创建 `cloudfunctions/manageGroup/package.json`

## 2. 组件

- [x] 2.1 创建 `components/empty-state/`：空状态组件（json/wxml/js/less）

## 3. 标签管理页

- [x] 3.1 创建 `pages/tags/index.json`
- [x] 3.2 创建 `pages/tags/index.wxml`：标签列表 + 新增按钮 + 编辑/删除操作
- [x] 3.3 创建 `pages/tags/index.js`：标签加载、增删改逻辑
- [x] 3.4 创建 `pages/tags/index.less`

## 4. 分组管理页

- [x] 4.1 创建 `pages/groups/index.json`
- [x] 4.2 创建 `pages/groups/index.wxml`：分组列表 + 新增按钮 + 编辑/删除操作
- [x] 4.3 创建 `pages/groups/index.js`：分组加载、增删改逻辑
- [x] 4.4 创建 `pages/groups/index.less`

## 5. 分组详情页

- [x] 5.1 创建 `pages/group/detail/index.json`
- [x] 5.2 创建 `pages/group/detail/index.wxml`：分组信息 + 图片集瀑布流
- [x] 5.3 创建 `pages/group/detail/index.js`：分组详情加载、瀑布流数据
- [x] 5.4 创建 `pages/group/detail/index.less`

## 6. 故事集列表页

- [x] 6.1 创建 `pages/stories/index.json`
- [x] 6.2 创建 `pages/stories/index.wxml`：故事列表 + 筛选
- [x] 6.3 创建 `pages/stories/index.js`：加载故事列表
- [x] 6.4 创建 `pages/stories/index.less`

## 7. 我的页面改造

- [x] 7.1 重写 `pages/my/index.wxml`：个人信息 + 统计数据 + 管理入口 + 设置入口
- [x] 7.2 重写 `pages/my/index.js`：数据统计、导航逻辑
- [x] 7.3 重写 `pages/my/index.less`

## 8. 搜索页改造

- [x] 8.1 重写 `pages/search/index.wxml`：搜索框 + 结果列表
- [x] 8.2 重写 `pages/search/index.js`：搜索逻辑
- [x] 8.3 重写 `pages/search/index.less`

## 9. 设置页改造

- [x] 9.1 重写 `pages/setting/index.wxml`：主题切换 + 关于信息
- [x] 9.2 重写 `pages/setting/index.js`：主题切换逻辑
- [x] 9.3 重写 `pages/setting/index.less`

## 10. 验证

- [ ] 10.1 标签增删改功能正常，改名后图片集同步
- [ ] 10.2 分组增删改功能正常，改名后图片集同步
- [ ] 10.3 分组详情页显示正确
- [ ] 10.4 故事集列表展示正常
- [ ] 10.5 我的页面统计和管理入口正常
- [ ] 10.6 搜索功能正常
- [ ] 10.7 主题切换功能正常
- [ ] 10.8 空状态组件在多处正常显示