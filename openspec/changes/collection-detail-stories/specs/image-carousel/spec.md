## ADDED Requirements

### Requirement: 全宽走马灯
image-carousel 组件 SHALL 以全宽 swiper 形式展示图片，支持手动滑动切换。

#### Scenario: 单图显示
- **WHEN** 传入 images 数组长度为 1
- **THEN** 显示单张图片，不可滑动，无指示器

#### Scenario: 多图显示
- **WHEN** 传入 images 数组长度为 5
- **THEN** 显示 5 张图片，可手动滑动，底部显示圆点指示器，当前图片对应圆点高亮

### Requirement: 图片适配
组件 SHALL 使用 `mode="aspectFill"` 确保图片填满容器并保持比例。

#### Scenario: 图片比例适配
- **WHEN** 图片尺寸各不相同
- **THEN** 所有图片以 aspectFill 模式显示，填满走马灯容器