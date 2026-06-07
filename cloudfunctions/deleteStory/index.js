// ========================================
// 云函数 - deleteStory
// 删除故事，清除 image_collections 的 intro 引用
// 返回格式: { code: number, msg: string, data: null }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 删除故事
 * @param {Object} event
 * @param {string} event.storyId - 故事 ID（必填）
 * @returns {Object} { code, msg, data: null }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { storyId } = event;

  // 参数校验
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!storyId) {
    return { code: 1, msg: '参数不完整：缺少 storyId', data: null };
  }

  try {
    // 查询故事
    const storyResult = await db.collection('stories').doc(storyId).get();
    const story = storyResult.data;

    if (!story) {
      return { code: 1, msg: '故事不存在', data: null };
    }

    if (story._openid !== OPENID) {
      return { code: -1, msg: '无权操作', data: null };
    }

    const imageCollectionId = story.imageCollectionId;
    const isIntro = story.isIntro;

    // 删除故事
    await db.collection('stories').doc(storyId).remove();

    // 如果删除的是简介故事，清除 image_collections 的 intro 引用
    if (isIntro && imageCollectionId) {
      await db.collection('image_collections').doc(imageCollectionId).update({
        data: {
          introStoryId: null,
          introStoryPreview: null,
          updateTime: Date.now(),
        },
      });
    }

    return {
      code: 0,
      msg: '删除成功',
      data: null,
    };
  } catch (error) {
    console.error('deleteStory error:', error);
    return {
      code: -1,
      msg: error.message || '删除失败',
      data: null,
    };
  }
};