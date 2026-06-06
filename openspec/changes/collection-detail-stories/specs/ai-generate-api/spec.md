## ADDED Requirements

### Requirement: AI 生成文本
云函数 `aiGenerate` SHALL 接收图片 fileID 数组和 prompt 文本，调用 OpenAI GPT-4o 多模态 API 生成故事或简介。

#### Scenario: 生成故事
- **WHEN** 调用 `aiGenerate({ prompt: "写一段浪漫的故事", imageFileIDs: ["cloud://..."] })`
- **THEN** 调用 GPT-4o API，将图片转为临时 URL 传入，返回生成的文本内容

#### Scenario: 调用次数限制
- **WHEN** 用户当日已调用 20 次
- **THEN** 返回错误 `{ errCode: 2, errMsg: "今日 AI 调用次数已用完" }`

#### Scenario: API 调用失败
- **WHEN** OpenAI API 返回错误
- **THEN** 返回错误 `{ errCode: 3, errMsg: "AI 服务暂时不可用" }`

### Requirement: 图片 URL 转换
云函数 SHALL 将云存储 fileID 通过 `cloud.getTempFileURL` 转换为临时 URL 再传给 GPT-4o。

#### Scenario: fileID 转临时 URL
- **WHEN** 传入 fileID 数组
- **THEN** 每个 fileID 转换为临时 URL，有效期 2 小时