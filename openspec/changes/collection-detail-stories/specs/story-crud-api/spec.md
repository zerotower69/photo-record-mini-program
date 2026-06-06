## ADDED Requirements

### Requirement: 新增故事
云函数 `addStory` SHALL 在 stories 集合中新增一条故事记录。

#### Scenario: 新增普通故事
- **WHEN** 调用 `addStory({ imageCollectionId: "xxx", title: "故事标题", content: "...", isIntro: false })`
- **THEN** stories 集合新增一条记录，imageCollectionId 关联正确

#### Scenario: 新增简介故事
- **WHEN** 调用 `addStory({ imageCollectionId: "xxx", title: "...", content: "...", isIntro: true })`
- **THEN** 先将同图片集其他故事的 isIntro 设为 false，再新增故事，更新 image_collections 的 introStoryId 和 introStoryPreview

### Requirement: 更新故事
云函数 `updateStory` SHALL 更新故事的标题、内容和简介标记。

#### Scenario: 更新为简介
- **WHEN** 调用 `updateStory({ storyId: "yyy", isIntro: true })`
- **THEN** 先将同图片集其他故事 isIntro 设为 false，再更新当前故事，同步更新 image_collections 的 intro 字段

### Requirement: 删除故事
云函数 `deleteStory` SHALL 删除故事记录，如果删除的是简介故事，清除 image_collections 的 intro 引用。

#### Scenario: 删除简介故事
- **WHEN** 调用 `deleteStory({ storyId: "intro-story-id" })`
- **THEN** 删除该故事，将对应 image_collections 的 introStoryId 和 introStoryPreview 设为 null