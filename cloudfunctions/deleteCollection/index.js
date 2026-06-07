// ========================================
// 云函数 - deleteCollection
// 删除图片集及其关联的故事、云存储图片
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 删除图片集
 * @param {Object} event
 * @param {string} event.collectionId - 图片集 ID（必填）
 * @returns {Object} { code, msg, data }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { collectionId } = event;

  // ---- 参数校验 ----
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!collectionId) {
    return { code: 1, msg: '参数不完整：缺少 collectionId', data: null };
  }

  // ---- 查询图片集，校验权限 ----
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
    // ---- 1. 删除关联的 stories ----
    const storiesResult = await db.collection('stories')
      .where({ imageCollectionId: collectionId })
      .get();

    const storyIds = storiesResult.data.map((s) => s._id);

    if (storyIds.length > 0) {
      // 批量删除 stories（云开发数据库不支持批量删除，逐个删除）
      const deleteStoryPromises = storyIds.map((id) =>
        db.collection('stories').doc(id).remove()
      );
      await Promise.all(deleteStoryPromises);
    }

    // ---- 2. 删除云存储中的图片 ----
    const images = collection.images || [];
    const fileIDs = images
      .filter((img) => img.fileID && img.fileID.startsWith('cloud://'))
      .map((img) => img.fileID);

    if (fileIDs.length > 0) {
      try {
        await cloud.deleteFile({ fileList: fileIDs });
      } catch (e) {
        // 删除云存储文件失败不阻塞主流程
        console.warn('删除云存储图片失败（非致命）:', e);
      }
    }

    // ---- 3. 删除 image_collections 记录 ----
    await db.collection('image_collections').doc(collectionId).remove();

    return {
      code: 0,
      msg: '删除成功',
      data: {
        collectionId,
        deletedStories: storyIds.length,
        deletedImages: fileIDs.length,
      },
    };
  } catch (error) {
    console.error('deleteCollection error:', error);
    return {
      code: -1,
      msg: error.message || '删除失败',
      data: null,
    };
  }
};