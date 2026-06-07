## ADDED Requirements

### Requirement: 删除分组同步 homeTabs
分组管理页删除分组时 SHALL 同步清理 Westore store 中引用了该分组的 homeTab。

#### Scenario: 删除已配置为 tab 的分组
- **WHEN** 用户在分组管理页删除分组"旅行"，且"旅行"是首页 tab 之一
- **THEN** store.data.homeTabs 中移除"旅行"对应的条目

#### Scenario: 删除未配置为 tab 的分组
- **WHEN** 用户在分组管理页删除分组"临时"
- **THEN** store.data.homeTabs 不变（无匹配条目）

### Requirement: 改名分组同步 homeTabs
分组管理页修改分组名称时 SHALL 同步更新 Westore store 中对应 tab 的 name。

#### Scenario: 改名已配置为 tab 的分组
- **WHEN** 用户将分组"旅行"改名为"旅途"
- **THEN** store.data.homeTabs 中对应条目的 name 更新为"旅途"
