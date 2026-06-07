// ========================================
// 云函数 - addStory
// 新增故事，简介唯一性处理，更新 image_collections intro 字段
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 新增故事
 * @param {Object} event
 * @param {string} event.imageCollectionId - 所属图片集 ID（必填）
 * @param {string} event.title - 故事标题（必填）
 * @param {string} event.content - 故事内容（必填）
 * @param {boolean} [event.isIntro] - 是否设为简介，默认 false
 * @returns {Object} { code, msg, data: { storyId } }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const {
    imageCollectionId,
    title,
    content,
    isIntro = false,
  } = event;

  // 参数校验
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!imageCollectionId) {
    return { code: 1, msg: '参数不完整：缺少 imageCollectionId', data: null };
  }

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return { code: 1, msg: '参数不完整：标题不能为空', data: null };
  }

  if (!content || typeof content !== 'string' || content.trim() === '') {
    return { code: 1, msg: '参数不完整：内容不能为空', data: null };
  }

  try {
    // 校验图片集存在且属于当前用户
    const collectionResult = await db.collection('image_collections')
      .doc(imageCollectionId)
      .get();

    const collection = collectionResult.data;

    if (!collection) {
      return { code: 1, msg: '图片集不存在', data: null };
    }

    if (collection._openid !== OPENID) {
      return { code: -1, msg: '无权操作', data: null };
    }

    // 简介唯一性处理：如果设为简介，先取消同图片集其他故事的 isIntro 标记
    if (isIntro) {
      const introStories = await db.collection('stories')
        .where({
          imageCollectionId,
          isIntro: true,
        })
        .get();

      // 批量取消其他故事的 isIntro
      const updatePromises = (introStories.data || []).map((story) =>
        db.collection('stories').doc(story._id).update({
          data: { isIntro: false, updateTime: Date.now() },
        })
      );
      await Promise.all(updatePromises);
    }

    // 新增故事
    const now = Date.now();
    const addResult = await db.collection('stories').add({
      data: {
        _openid: OPENID,
        imageCollectionId,
        title: title.trim(),
        content: content.trim(),
        isIntro: !!isIntro,
        createTime: now,
        updateTime: now,
      },
    });

    // 更新 image_collections 的 intro 字段
    if (isIntro) {
      const introPreview = content.trim().length > 50
        ? content.trim().substring(0, 50) + '...'
        : content.trim();

      await db.collection('image_collections').doc(imageCollectionId).update({
        data: {
          introStoryId: addResult._id,
          introStoryPreview: introPreview,
          updateTime: now,
        },
      });
    }

    return {
      code: 0,
      msg: '新增成功',
      data: { storyId: addResult._id },
    };
  } catch (error) {
    console.error('addStory error:', error);
    return {
      code: -1,
      msg: error.message || '新增失败',
      data: null,
    };
  }
};