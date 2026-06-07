// ========================================
// 云函数 - updateStory
// 更新故事，简介唯一性处理
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 更新故事
 * @param {Object} event
 * @param {string} event.storyId - 故事 ID（必填）
 * @param {string} [event.title] - 故事标题
 * @param {string} [event.content] - 故事内容
 * @param {boolean} [event.isIntro] - 是否设为简介
 * @returns {Object} { code, msg, data: null }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const {
    storyId,
    title,
    content,
    isIntro,
  } = event;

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

    // 简介唯一性处理：如果设为简介，先取消同图片集其他故事的 isIntro 标记
    if (isIntro) {
      const introStories = await db.collection('stories')
        .where({
          imageCollectionId,
          isIntro: true,
          _id: db.command.neq(storyId),
        })
        .get();

      const updatePromises = (introStories.data || []).map((s) =>
        db.collection('stories').doc(s._id).update({
          data: { isIntro: false, updateTime: Date.now() },
        })
      );
      await Promise.all(updatePromises);
    }

    // 构建更新数据
    const now = Date.now();
    const updateData = { updateTime: now };

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return { code: 1, msg: '标题不能为空', data: null };
      }
      updateData.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== 'string' || content.trim() === '') {
        return { code: 1, msg: '内容不能为空', data: null };
      }
      updateData.content = content.trim();
    }

    if (isIntro !== undefined) {
      updateData.isIntro = !!isIntro;
    }

    await db.collection('stories').doc(storyId).update({
      data: updateData,
    });

    // 同步更新 image_collections 的 intro 字段
    if (isIntro !== undefined) {
      if (isIntro) {
        // 设为简介：更新 intro 引用
        const effectiveContent = updateData.content || story.content;
        const introPreview = effectiveContent.length > 50
          ? effectiveContent.substring(0, 50) + '...'
          : effectiveContent;

        await db.collection('image_collections').doc(imageCollectionId).update({
          data: {
            introStoryId: storyId,
            introStoryPreview: introPreview,
            updateTime: now,
          },
        });
      } else {
        // 取消简介：如果当前故事是图片集的简介，清除引用
        const collectionResult = await db.collection('image_collections')
          .doc(imageCollectionId)
          .get();
        const collection = collectionResult.data;

        if (collection && collection.introStoryId === storyId) {
          await db.collection('image_collections').doc(imageCollectionId).update({
            data: {
              introStoryId: null,
              introStoryPreview: null,
              updateTime: now,
            },
          });
        }
      }
    }

    return {
      code: 0,
      msg: '更新成功',
      data: null,
    };
  } catch (error) {
    console.error('updateStory error:', error);
    return {
      code: -1,
      msg: error.message || '更新失败',
      data: null,
    };
  }
};