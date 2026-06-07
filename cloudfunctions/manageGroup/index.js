// ========================================
// 云函数 - manageGroup
// 分组增删改，改名时批量同步 image_collections
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

/**
 * 管理分组
 * @param {Object} event
 * @param {string} event.action - 操作类型: create | update | delete
 * @param {string} [event.name] - 分组名称 (create/update 必填)
 * @param {string} [event.description] - 分组描述 (create/update 可选)
 * @param {string} [event.groupId] - 分组 ID (update/delete 必填)
 * @returns {Object} { code, msg, data }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();

  if (!OPENID) {
    return { code: -1, msg: '未获取到用户身份', data: null };
  }

  const { action, name, description, groupId } = event;

  try {
    switch (action) {
      case 'create':
        return await createGroup(OPENID, name, description);
      case 'update':
        return await updateGroup(OPENID, groupId, name, description);
      case 'delete':
        return await deleteGroup(OPENID, groupId);
      default:
        return { code: 1, msg: `未知操作: ${action}`, data: null };
    }
  } catch (error) {
    console.error('manageGroup error:', error);
    return { code: -1, msg: error.message || '操作失败', data: null };
  }
};

/**
 * 创建分组
 */
async function createGroup(openid, name, description) {
  if (!name || !name.trim()) {
    return { code: 1, msg: '分组名称不能为空', data: null };
  }

  const trimmedName = name.trim();
  const trimmedDesc = (description || '').trim();

  // 检查名称唯一性
  const existResult = await db.collection('groups')
    .where({ _openid: openid, name: trimmedName })
    .count();

  if (existResult.total > 0) {
    return { code: 1, msg: '分组名称已存在', data: null };
  }

  const result = await db.collection('groups').add({
    data: {
      _openid: openid,
      name: trimmedName,
      description: trimmedDesc,
      createTime: db.serverDate(),
      updateTime: db.serverDate(),
    },
  });

  return {
    code: 0,
    msg: '创建成功',
    data: { groupId: result._id, name: trimmedName, description: trimmedDesc },
  };
}

/**
 * 更新分组信息，改名时同步更新 image_collections 中的 groupName
 */
async function updateGroup(openid, groupId, name, description) {
  if (!groupId) {
    return { code: 1, msg: '分组 ID 不能为空', data: null };
  }
  if (!name || !name.trim()) {
    return { code: 1, msg: '分组名称不能为空', data: null };
  }

  const trimmedName = name.trim();
  const trimmedDesc = description !== undefined ? (description || '').trim() : undefined;

  // 获取原分组信息
  const groupResult = await db.collection('groups').doc(groupId).get();
  const group = groupResult.data;

  if (!group || group._openid !== openid) {
    return { code: 1, msg: '分组不存在或无权限', data: null };
  }

  const oldName = group.name;
  const nameChanged = oldName !== trimmedName;

  // 检查新名称唯一性（仅名称变化时）
  if (nameChanged) {
    const existResult = await db.collection('groups')
      .where({ _openid: openid, name: trimmedName })
      .count();

    if (existResult.total > 0) {
      return { code: 1, msg: '分组名称已存在', data: null };
    }
  }

  // 构建更新数据
  const updateData = { updateTime: db.serverDate() };
  if (nameChanged) updateData.name = trimmedName;
  if (trimmedDesc !== undefined && trimmedDesc !== group.description) {
    updateData.description = trimmedDesc;
  }

  // 无实质变更
  if (Object.keys(updateData).length === 1) {
    return { code: 0, msg: '信息未变化', data: { groupId, name: trimmedName } };
  }

  // 更新分组
  await db.collection('groups').doc(groupId).update({ data: updateData });

  // 名称变化时，批量同步 image_collections 中的 groupName
  if (nameChanged) {
    try {
      const collectionsResult = await db.collection('image_collections')
        .where({ _openid: openid, groupIds: _.in([groupId]) })
        .get();

      const collections = collectionsResult.data;

      for (const col of collections) {
        await db.collection('image_collections').doc(col._id).update({
          data: { groupName: trimmedName, updateTime: db.serverDate() },
        });
      }
    } catch (syncError) {
      console.error('同步 groupName 失败:', syncError);
      return {
        code: 0,
        msg: '分组已更新，但部分图片集同步失败，请重试',
        data: { groupId, name: trimmedName },
      };
    }
  }

  return { code: 0, msg: '更新成功', data: { groupId, name: trimmedName } };
}

/**
 * 删除分组（不清理已关联的图片集）
 */
async function deleteGroup(openid, groupId) {
  if (!groupId) {
    return { code: 1, msg: '分组 ID 不能为空', data: null };
  }

  // 验证分组存在且属于当前用户
  const groupResult = await db.collection('groups').doc(groupId).get();
  const group = groupResult.data;

  if (!group || group._openid !== openid) {
    return { code: 1, msg: '分组不存在或无权限', data: null };
  }

  await db.collection('groups').doc(groupId).remove();

  return { code: 0, msg: '删除成功', data: { groupId } };
}
