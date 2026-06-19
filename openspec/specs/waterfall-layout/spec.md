# waterfall-layout Specification

## Purpose
TBD - created by archiving change home-waterfall. Update Purpose after archive.
## Requirements
### Requirement: 双列瀑布流布局
首页 SHALL 以双列瀑布流形式展示图片集，使用 JS 两列高度计算算法，每次将新卡片分配到较矮的列。

#### Scenario: 首页加载显示瀑布流
- **WHEN** 用户进入首页
- **THEN** 图片集卡片以双列瀑布流形式排列，左右列高度接近平衡

#### Scenario: 卡片分配到较矮列
- **WHEN** 左列高度为 500rpx，右列高度为 300rpx，新卡片高度为 200rpx
- **THEN** 新卡片放置在右列

### Requirement: 下拉刷新
首页 SHALL 支持下拉刷新，刷新后重新加载第一页数据。

#### Scenario: 下拉刷新成功
- **WHEN** 用户在首页顶部下拉
- **THEN** 显示刷新动画，重新加载第一页瀑布流数据，刷新完成后动画消失

### Requirement: 上拉加载更多
首页 SHALL 支持滚动到底部自动加载下一页数据，直到没有更多数据。

#### Scenario: 加载更多数据
- **WHEN** 用户滚动到页面底部且 hasMore 为 true
- **THEN** 加载下一页数据追加到瀑布流，加载中显示 loading 提示

#### Scenario: 无更多数据
- **WHEN** 用户滚动到页面底部且 hasMore 为 false
- **THEN** 显示「没有更多了」提示

### Requirement: 顶部导航栏
首页顶部 SHALL 包含搜索入口（放大镜图标）和标签筛选入口。

#### Scenario: 点击搜索入口
- **WHEN** 用户点击顶部搜索图标
- **THEN** 跳转到搜索页面

#### Scenario: 点击标签筛选
- **WHEN** 用户点击标签筛选按钮
- **THEN** 弹出标签选择面板，选择一个标签后瀑布流按标签过滤

### Requirement: 瀑布流列高计算工具
`utils/waterfall.js` SHALL 导出 `Waterfall` 类，维护左右列高度，提供 `add(itemHeight)` 方法和 `reset()` 方法。

#### Scenario: 分配 item 到较矮列
- **WHEN** 调用 `waterfall.add(200)` 且左列高度低于右列
- **THEN** 返回 `{ column: 0, top: <左列当前高度> }`，左列高度增加 200

#### Scenario: 重置瀑布流
- **WHEN** 下拉刷新时调用 `waterfall.reset()`
- **THEN** 左右列高度均归零

