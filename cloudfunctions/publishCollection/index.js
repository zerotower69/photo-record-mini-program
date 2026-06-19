// ========================================
// 云函数 - publishCollection
// 发布图片集：参数校验、查询 tagNames/groupName、写入 image_collections
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 发布图片集
 * @param {Object} event
 * @param {string} event.title    - 图片集标题（必填）
 * @param {Object[]} event.images - 图片对象数组 [{ fileID, width, height }]（必填，至少 1 张）
 * @param {string[]} [event.tagIds]  - 标签 ID 数组
 * @param {string} [event.groupId]   - 分组 ID
 * @returns {Object} { code, msg, data: { collectionId } }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const {
    title,
    images = [],
    tagIds = [],
    groupId = '',
  } = event;

  // ---- 参数校验 ----
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return { code: 1, msg: '参数不完整：标题不能为空', data: null };
  }

  if (!Array.isArray(images) || images.length === 0) {
    return { code: 1, msg: '参数不完整：至少需要一张图片', data: null };
  }

  if (images.length > 20) {
    return { code: 1, msg: '最多支持 20 张图片', data: null };
  }

  // 校验每张图片数据格式
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    if (!img || typeof img !== 'object' || !img.fileID) {
      return { code: 1, msg: `第 ${i + 1} 张图片数据不完整`, data: null };
    }
  }

  try {
    // ---- 查询标签名称，填充冗余字段 ----
    let tagNames = [];
    if (tagIds.length > 0) {
      // 查询所有标签，取交集
      const tagResult = await db.collection('tags')
        .where({
          _openid: OPENID,
          _id: db.command.in(tagIds),
        })
        .get();
      tagNames = tagResult.data.map(tag => tag.name);
    }

    // ---- 查询分组名称，填充冗余字段 ----
    let groupName = '';
    if (groupId) {
      try {
        const groupResult = await db.collection('groups')
          .doc(groupId)
          .get();
        const group = groupResult.data;
        if (group) {
          groupName = group.name || '';
        }
      } catch (e) {
        // 分组不存在或已删除，groupName 保持为空字符串
        groupName = '';
      }
    }

    // ---- 写入 image_collections ----
    const now = Date.now();
    const addResult = await db.collection('image_collections').add({
      data: {
        _openid: OPENID,
        title: title.trim(),
        images,
        tagIds,
        tagNames,
        groupId,
        groupName,
        createTime: now,
        updateTime: now,
      },
    });

    return {
      code: 0,
      msg: '发布成功',
      data: {
        collectionId: addResult._id,
        tagNames,
        groupName,
      },
    };
  } catch (error) {
    console.error('publishCollection error:', error);
    return {
      code: -1,
      msg: error.message || '发布失败',
      data: null,
    };
  }
};