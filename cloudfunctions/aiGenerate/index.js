// ========================================
// 云函数 - aiGenerate
// 参数校验、次数限制、fileID 转临时 URL、调用 GPT-4o API
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

// 每日 AI 调用次数上限
const DAILY_LIMIT = 20;

// OpenAI API 配置（从云函数环境变量读取）
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_API_BASE = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1';

/**
 * AI 生成文本
 * @param {Object} event
 * @param {string} event.prompt - 用户提示词（必填）
 * @param {string[]} event.imageFileIDs - 云存储 fileID 数组（可选）
 * @returns {Object} { code, msg, data: { content } }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const {
    prompt,
    imageFileIDs = [],
  } = event;

  // 参数校验
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!prompt || typeof prompt !== 'string' || prompt.trim() === '') {
    return { code: 1, msg: '参数不完整：请输入提示词', data: null };
  }

  if (!OPENAI_API_KEY) {
    return { code: 3, msg: 'AI 服务未配置，请联系管理员', data: null };
  }

  try {
    // 次数限制：查询当日调用次数
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayStartTs = todayStart.getTime();

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const todayEndTs = todayEnd.getTime();

    // 查询 ai_usage 集合中今日调用次数
    let usageRecord;
    try {
      const usageResult = await db.collection('ai_usage')
        .where({
          _openid: OPENID,
          date: db.command.gte(todayStartTs).and(db.command.lte(todayEndTs)),
        })
        .get();

      usageRecord = usageResult.data[0] || null;
    } catch (e) {
      // ai_usage 集合可能不存在，忽略
      usageRecord = null;
    }

    const todayCount = usageRecord ? usageRecord.count : 0;

    if (todayCount >= DAILY_LIMIT) {
      return { code: 2, msg: '今日 AI 调用次数已用完，请明天再试', data: null };
    }

    // 将 fileID 转换为临时 URL
    let imageUrls = [];
    if (imageFileIDs.length > 0) {
      const tempResult = await cloud.getTempFileURL({
        fileList: imageFileIDs,
      });

      imageUrls = (tempResult.fileList || [])
        .filter((f) => f.tempFileURL)
        .map((f) => f.tempFileURL);
    }

    // 构建 GPT-4o 请求
    const messages = [
      {
        role: 'system',
        content: '你是一个创意写作助手。请根据用户提供的图片和提示词，生成高质量的文字内容。',
      },
    ];

    // 用户消息：包含文本和图片
    const userContent = [];

    if (imageUrls.length > 0) {
      imageUrls.forEach((url) => {
        userContent.push({
          type: 'image_url',
          image_url: { url },
        });
      });
    }

    userContent.push({
      type: 'text',
      text: prompt.trim(),
    });

    messages.push({
      role: 'user',
      content: userContent,
    });

    // 调用 OpenAI API
    const fetch = require('node-fetch');
    const apiUrl = `${OPENAI_API_BASE}/chat/completions`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages,
        max_tokens: 2000,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('OpenAI API error:', response.status, errorBody);
      return { code: 3, msg: 'AI 服务暂时不可用，请稍后重试', data: null };
    }

    const result = await response.json();
    const generatedContent = result.choices?.[0]?.message?.content || '';

    if (!generatedContent) {
      return { code: 3, msg: 'AI 生成内容为空，请重试', data: null };
    }

    // 更新调用次数
    const now = Date.now();
    if (usageRecord) {
      await db.collection('ai_usage').doc(usageRecord._id).update({
        data: {
          count: db.command.inc(1),
          updateTime: now,
        },
      });
    } else {
      await db.collection('ai_usage').add({
        data: {
          _openid: OPENID,
          date: todayStartTs,
          count: 1,
          createTime: now,
          updateTime: now,
        },
      });
    }

    return {
      code: 0,
      msg: '生成成功',
      data: {
        content: generatedContent,
      },
    };
  } catch (error) {
    console.error('aiGenerate error:', error);
    return {
      code: -1,
      msg: error.message || 'AI 生成失败',
      data: null,
    };
  }
};