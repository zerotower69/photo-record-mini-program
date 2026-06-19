## Why

帧思的核心体验是浏览图片集。首页需要以双列瀑布流形式展示所有图片集，支持多图轮播预览、简介文字、标签和分组信息，并提供快速发布入口。这是用户打开小程序后的第一屏，需要良好的视觉表现和流畅的交互体验。

## What Changes

- **BREAKING**: 重写 `pages/home/index.*`，从模板卡片列表改为双列瀑布流布局
- 新增 `components/waterfall-card/` 瀑布流卡片组件，支持单图显示和多图 swiper 轮播
- 新增 `components/fab-button/` 悬浮发布按钮组件
- 新增 `utils/waterfall.js` 瀑布流列高计算工具
- 新增云函数 `getCollections` 提供瀑布流数据聚合查询
- 首页支持下拉刷新和上拉加载更多

## Capabilities

### New Capabilities

- `waterfall-layout`: 双列瀑布流布局，JS 两列高度计算，图片按最优列分配，支持下拉刷新和无限滚动加载
- `waterfall-card`: 瀑布流卡片组件，单图直接显示/多图 swiper 3s 轮播，info bar 展示标题+简介+标签+分组，骨架屏加载态
- `fab-publish`: 悬浮发布按钮，固定右下角，点击跳转发布页
- `get-collections-api`: 云函数 getCollections，聚合查询图片集数据，关联简介故事，分页返回

### Modified Capabilities

（无，所有能力均为新建）

## Impact

- `pages/home/index.*` — 完全重写
- `components/waterfall-card/` — 新增
- `components/fab-button/` — 新增
- `utils/waterfall.js` — 新增
- `cloudfunctions/getCollections/` — 新增云函数
- 依赖 `infrastructure-theme` change 的样式体系和云开发初始化