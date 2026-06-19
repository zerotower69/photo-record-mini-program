## Context

首页是用户进入小程序后的第一屏。需要以瀑布流形式展示所有图片集，给用户一种"探索发现"的视觉感受。当前 `pages/home/index` 是 TDesign 模板的卡片列表，需要完全重写。

约束：微信小程序不支持 DOM 操作，瀑布流需要用数据驱动方式实现（JS 计算列分配 → setData 渲染）。

## Goals / Non-Goals

**Goals:**
- 实现双列瀑布流布局，每次插入新卡片时选择较矮的列
- 单图卡片直接显示图片，多图卡片自动轮播
- 支持下拉刷新和上拉加载更多
- 右下角悬浮发布按钮
- 卡片点击跳转图片集详情页

**Non-Goals:**
- 不实现瀑布流动画（如卡片飞入效果）
- 不实现虚拟列表（瀑布流场景下复杂度高，后期优化）
- 不实现图片懒加载（微信小程序 image 组件自带懒加载）

## Decisions

### 1. 瀑布流算法：每次插入选较矮列

**选择**: 维护左右列累计高度，遍历数据时为每个 item 分配到较矮列，记录该 item 的列索引和 top 位置。

```js
class Waterfall {
  constructor(columnWidth) {
    this.leftHeight = 0;
    this.rightHeight = 0;
    this.columnWidth = columnWidth;
  }
  add(itemHeight) {
    const column = this.leftHeight <= this.rightHeight ? 0 : 1;
    const top = column === 0 ? this.leftHeight : this.rightHeight;
    if (column === 0) this.leftHeight += itemHeight;
    else this.rightHeight += itemHeight;
    return { column, top };
  }
}
```

**替代方案**: CSS columns 属性 — 但微信小程序的 CSS columns 支持有限，且列顺序是上→下而非左→右，不符合预期。

### 2. 多图轮播：swiper 组件

**选择**: 使用微信小程序原生 `<swiper>` 组件，设置 `autoplay` + `interval="3000"` + `circular`。

**原因**: 原生组件性能好，支持手势滑动，无需额外依赖。

### 3. 卡片图片高度计算

**选择**: 图片上传时保存 `width` 和 `height`，卡片渲染时根据 `columnWidth / width * height` 计算显示高度。

**原因**: 瀑布流需要预知每张图片的显示高度才能正确分配列。如果等图片加载完再获取尺寸，会导致布局跳动。

### 4. 分页策略

**选择**: 使用 `pageSize` + `pageNum` 分页，云函数 `getCollections` 每次返回固定数量数据。前端维护 `hasMore` 状态控制"加载更多"。

### 5. 骨架屏

**选择**: 首次加载时显示 4 个骨架屏卡片占位（2列×2行），数据加载完成后替换。

**原因**: 提升感知性能，避免白屏等待。

## Risks / Trade-offs

- **图片高度误差**: 如果上传时未保存正确的宽高比，瀑布流分配会不准确。→ 上传时强制获取图片信息（`wx.getImageInfo`）
- **瀑布流性能**: 大量数据时 setData 会变慢。→ 首屏限制 20 条，分页加载
- **swiper 在低端机上卡顿**: → 多图卡片最多显示 9 张，超出只显示前 9 张

## Open Questions

（无）