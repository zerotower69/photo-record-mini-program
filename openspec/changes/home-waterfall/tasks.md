## 1. 工具函数

- [ ] 1.1 创建 `utils/waterfall.js`：Waterfall 类（leftHeight/rightHeight/columnWidth/add/reset）

## 2. 云函数

- [ ] 2.1 创建 `cloudfunctions/getCollections/index.js`：查询 image_collections，关联 stories 获取 introStoryPreview，分页，筛选，倒序
- [ ] 2.2 创建 `cloudfunctions/getCollections/package.json`：依赖声明
- [ ] 2.3 创建 `cloudfunctions/getCollections/config.json`：云函数配置

## 3. 组件

- [ ] 3.1 创建 `components/waterfall-card/index.json`：组件配置
- [ ] 3.2 创建 `components/waterfall-card/index.wxml`：单图 image / 多图 swiper + info bar 模板
- [ ] 3.3 创建 `components/waterfall-card/index.js`：图片高度计算、swiper 配置、点击跳转逻辑
- [ ] 3.4 创建 `components/waterfall-card/index.less`：卡片样式、骨架屏样式、info bar 样式（使用 CSS 变量）
- [ ] 3.5 创建 `components/fab-button/index.json`：组件配置
- [ ] 3.6 创建 `components/fab-button/index.wxml`：圆形按钮模板
- [ ] 3.7 创建 `components/fab-button/index.js`：点击跳转发布页
- [ ] 3.8 创建 `components/fab-button/index.less`：FAB 样式（fixed 定位、主题色、阴影）

## 4. 首页重写

- [ ] 4.1 重写 `pages/home/index.json`：引入 waterfall-card、fab-button 组件
- [ ] 4.2 重写 `pages/home/index.wxml`：顶部导航栏 + 双列瀑布流容器 + 骨架屏 + FAB 按钮
- [ ] 4.3 重写 `pages/home/index.js`：Waterfall 实例化、数据加载、下拉刷新、上拉加载、标签筛选
- [ ] 4.4 重写 `pages/home/index.less`：瀑布流布局样式（使用 CSS 变量）

## 5. 验证

- [ ] 5.1 瀑布流双列布局视觉正确，左右列高度接近平衡
- [ ] 5.2 单图卡片正常显示，多图卡片 swiper 自动轮播
- [ ] 5.3 下拉刷新和上拉加载功能正常
- [ ] 5.4 FAB 按钮点击跳转发布页
- [ ] 5.5 骨架屏在加载完成后消失
- [ ] 5.6 云函数 getCollections 返回正确的分页数据