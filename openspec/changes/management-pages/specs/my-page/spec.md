## ADDED Requirements

### Requirement: 个人信息区域
我的页面 SHALL 显示用户头像、昵称。

#### Scenario: 用户信息展示
- **WHEN** 用户进入我的页面
- **THEN** 顶部显示用户头像和昵称

### Requirement: 统计信息
我的页面 SHALL 显示图片集总数、故事总数。

#### Scenario: 统计数据
- **WHEN** 用户有 10 个图片集和 25 条故事
- **THEN** 我的页面显示「图片集 10」「故事 25」

### Requirement: 管理入口
我的页面 SHALL 提供标签管理、分组管理入口。

#### Scenario: 管理入口导航
- **WHEN** 用户点击「标签管理」
- **THEN** 跳转到标签管理页

### Requirement: 设置入口
我的页面 SHALL 提供设置入口。

#### Scenario: 设置入口
- **WHEN** 用户点击「设置」
- **THEN** 跳转到设置页面