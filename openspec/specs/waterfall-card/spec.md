# waterfall-card Specification

## Purpose
TBD - created by archiving change home-waterfall. Update Purpose after archive.
## Requirements
### Requirement: 单图卡片显示
当图片集只有一张图片时，卡片 SHALL 直接显示该图片，下方显示 info bar。

#### Scenario: 单图卡片渲染
- **WHEN** 图片集 images 数组长度为 1
- **THEN** 卡片显示单张图片（mode="widthFix"），图片下方显示标题、简介预览、标签、分组名

### Requirement: 多图卡片轮播
当图片集有多张图片时，卡片 SHALL 使用 swiper 组件自动轮播，3 秒切换一张，循环播放。

#### Scenario: 多图轮播自动切换
- **WHEN** 图片集有 3 张图片，卡片渲染完成
- **THEN** swiper 每 3 秒自动切换到下一张图片，到达最后一张后循环回第一张

#### Scenario: 手动滑动切换
- **WHEN** 用户在卡片 swiper 上向左滑动
- **THEN** 切换到下一张图片

### Requirement: Info bar 信息展示
卡片底部的 info bar SHALL 显示：标题（最多 1 行，超出省略）、简介预览（introStoryPreview，最多 2 行，无简介时不显示）、标签（最多 3 个，超出显示 "+N"）、分组名。

#### Scenario: 完整 info bar
- **WHEN** 图片集有标题、简介、3 个标签和分组
- **THEN** info bar 显示标题、简介前 50 字、3 个标签、分组名

#### Scenario: 无简介时
- **WHEN** 图片集没有设置 introStoryId
- **THEN** info bar 不显示简介区域

### Requirement: 骨架屏加载态
首次加载时，卡片 SHALL 显示骨架屏占位，数据加载完成后替换为真实内容。

#### Scenario: 骨架屏显示
- **WHEN** 首页首次加载且数据尚未返回
- **THEN** 显示 4 个骨架屏卡片（灰色占位块，无实际内容）

#### Scenario: 骨架屏消失
- **WHEN** 数据加载完成
- **THEN** 骨架屏替换为真实图片集卡片

### Requirement: 卡片点击跳转
点击卡片 SHALL 跳转到对应图片集详情页。

#### Scenario: 点击卡片跳转详情
- **WHEN** 用户点击一个瀑布流卡片
- **THEN** 导航到 `pages/collection/index?id={collectionId}`

