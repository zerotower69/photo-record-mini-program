// ========================================
// 云函数 - updateCollection
// 更新图片集：更新 title/tagIds/groupId，同步冗余字段
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 更新图片集
 * @param {Object} event
 * @param {string} event.collectionId - 图片集 ID（必填）
 * @param {string} [event.title]      - 新标题
 * @param {string[]} [event.tagIds]   - 新标签 ID 数组
 * @param {string} [event.groupId]    - 新分组 ID
 * @returns {Object} { code, msg, data }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const {
    collectionId,
    title,
    tagIds,
    groupId,
  } = event;

  // ---- 参数校验 ----
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!collectionId) {
    return { code: 1, msg: '参数不完整：缺少 collectionId', data: null };
  }

  // 检查图片集是否存在且属于当前用户
  let collection;
  try {
    const result = await db.collection('image_collections').doc(collectionId).get();
    collection = result.data;
    if (!collection || collection._openid !== OPENID) {
      return { code: 2, msg: '图片集不存在或无权操作', data: null };
    }
  } catch (e) {
    return { code: 2, msg: '图片集不存在或无权操作', data: null };
  }

  try {
    const updateData = {};
    let hasUpdate = false;

    // ---- 更新标题 ----
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return { code: 1, msg: '标题不能为空', data: null };
      }
      updateData.title = title.trim();
      hasUpdate = true;
    }

    // ---- 更新标签 ----
    if (tagIds !== undefined) {
      if (!Array.isArray(tagIds)) {
        return { code: 1, msg: 'tagIds 格式错误', data: null };
      }
      updateData.tagIds = tagIds;

      // 同步查询标签名称
      if (tagIds.length > 0) {
        const tagResult = await db.collection('tags')
          .where({
            _openid: OPENID,
            _id: db.command.in(tagIds),
          })
          .get();
        updateData.tagNames = tagResult.data.map(tag => tag.name);
      } else {
        updateData.tagNames = [];
      }
      hasUpdate = true;
    }

    // ---- 更新分组 ----
    if (groupId !== undefined) {
      updateData.groupId = groupId;

      // 同步查询分组名称
      if (groupId) {
        try {
          const groupResult = await db.collection('groups')
            .doc(groupId)
            .get();
          const group = groupResult.data;
          updateData.groupName = group ? (group.name || '') : '';
        } catch (e) {
          updateData.groupName = '';
        }
      } else {
        updateData.groupName = '';
      }
      hasUpdate = true;
    }

    if (!hasUpdate) {
      return { code: 1, msg: '没有需要更新的字段', data: null };
    }

    // ---- 执行更新 ----
    updateData.updateTime = Date.now();
    await db.collection('image_collections').doc(collectionId).update({
      data: updateData,
    });

    return {
      code: 0,
      msg: '更新成功',
      data: {
        collectionId,
        updatedFields: Object.keys(updateData),
      },
    };
  } catch (error) {
    console.error('updateCollection error:', error);
    return {
      code: -1,
      msg: error.message || '更新失败',
      data: null,
    };
  }
};