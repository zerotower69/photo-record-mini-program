// ========================================
// 云函数 - manageTag
// 标签增删改，改名时批量同步 image_collections
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

/**
 * 管理标签
 * @param {Object} event
 * @param {string} event.action - 操作类型: create | update | delete
 * @param {string} [event.name] - 标签名称 (create/update 必填)
 * @param {string} [event.tagId] - 标签 ID (update/delete 必填)
 * @returns {Object} { code, msg, data }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();

  if (!OPENID) {
    return { code: -1, msg: '未获取到用户身份', data: null };
  }

  const { action, name, tagId } = event;

  try {
    switch (action) {
      case 'create':
        return await createTag(OPENID, name);
      case 'update':
        return await updateTag(OPENID, tagId, name);
      case 'delete':
        return await deleteTag(OPENID, tagId);
      default:
        return { code: 1, msg: `未知操作: ${action}`, data: null };
    }
  } catch (error) {
    console.error('manageTag error:', error);
    return { code: -1, msg: error.message || '操作失败', data: null };
  }
};

/**
 * 创建标签
 */
async function createTag(openid, name) {
  if (!name || !name.trim()) {
    return { code: 1, msg: '标签名称不能为空', data: null };
  }

  const trimmedName = name.trim();

  // 检查名称唯一性
  const existResult = await db.collection('tags')
    .where({ _openid: openid, name: trimmedName })
    .count();

  if (existResult.total > 0) {
    return { code: 1, msg: '标签名称已存在', data: null };
  }

  const result = await db.collection('tags').add({
    data: {
      _openid: openid,
      name: trimmedName,
      createTime: db.serverDate(),
      updateTime: db.serverDate(),
    },
  });

  return { code: 0, msg: '创建成功', data: { tagId: result._id, name: trimmedName } };
}

/**
 * 更新标签名称，同步更新 image_collections 中的 tagNames
 */
async function updateTag(openid, tagId, name) {
  if (!tagId) {
    return { code: 1, msg: '标签 ID 不能为空', data: null };
  }
  if (!name || !name.trim()) {
    return { code: 1, msg: '标签名称不能为空', data: null };
  }

  const trimmedName = name.trim();

  // 获取原标签信息
  const tagResult = await db.collection('tags').doc(tagId).get();
  const tag = tagResult.data;

  if (!tag || tag._openid !== openid) {
    return { code: 1, msg: '标签不存在或无权限', data: null };
  }

  const oldName = tag.name;

  // 名称未变化则跳过
  if (oldName === trimmedName) {
    return { code: 0, msg: '名称未变化', data: { tagId, name: trimmedName } };
  }

  // 检查新名称唯一性
  const existResult = await db.collection('tags')
    .where({ _openid: openid, name: trimmedName })
    .count();

  if (existResult.total > 0) {
    return { code: 1, msg: '标签名称已存在', data: null };
  }

  // 更新标签名称
  await db.collection('tags').doc(tagId).update({
    data: {
      name: trimmedName,
      updateTime: db.serverDate(),
    },
  });

  // 批量更新 image_collections 中的 tagNames
  try {
    const collectionsResult = await db.collection('image_collections')
      .where({ _openid: openid, tagIds: _.in([tagId]) })
      .get();

    const collections = collectionsResult.data;

    // 逐个更新（云开发不支持批量更新数组中的特定元素）
    for (const col of collections) {
      const tagNames = col.tagNames || [];
      const tagIds = col.tagIds || [];
      const index = tagIds.indexOf(tagId);

      if (index !== -1 && index < tagNames.length) {
        tagNames[index] = trimmedName;
        await db.collection('image_collections').doc(col._id).update({
          data: { tagNames, updateTime: db.serverDate() },
        });
      }
    }
  } catch (syncError) {
    console.error('同步 tagNames 失败:', syncError);
    // 标签已改名，但同步失败，返回部分成功
    return {
      code: 0,
      msg: '标签已更新，但部分图片集同步失败，请重试',
      data: { tagId, name: trimmedName },
    };
  }

  return { code: 0, msg: '更新成功', data: { tagId, name: trimmedName } };
}

/**
 * 删除标签（不清理已关联的图片集）
 */
async function deleteTag(openid, tagId) {
  if (!tagId) {
    return { code: 1, msg: '标签 ID 不能为空', data: null };
  }

  // 验证标签存在且属于当前用户
  const tagResult = await db.collection('tags').doc(tagId).get();
  const tag = tagResult.data;

  if (!tag || tag._openid !== openid) {
    return { code: 1, msg: '标签不存在或无权限', data: null };
  }

  await db.collection('tags').doc(tagId).remove();

  return { code: 0, msg: '删除成功', data: { tagId } };
}
