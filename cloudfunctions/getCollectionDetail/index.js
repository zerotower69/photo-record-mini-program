// ========================================
// 云函数 - getCollectionDetail
// 查询图片集详情 + 关联的所有故事
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

/**
 * 获取图片集详情
 * @param {Object} event
 * @param {string} event.collectionId - 图片集 ID（必填）
 * @returns {Object} { code, msg, data: { collection, stories } }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { collectionId } = event;

  // 参数校验
  if (!OPENID) {
    return { code: -1, msg: '用户未登录', data: null };
  }

  if (!collectionId) {
    return { code: 1, msg: '参数不完整：缺少 collectionId', data: null };
  }

  try {
    // 查询图片集
    const collectionResult = await db.collection('image_collections')
      .doc(collectionId)
      .get();

    const collection = collectionResult.data;

    if (!collection) {
      return { code: 1, msg: '图片集不存在', data: null };
    }

    // 权限校验：只能查询自己的图片集
    if (collection._openid !== OPENID) {
      return { code: -1, msg: '无权访问', data: null };
    }

    // 查询关联的所有故事，按创建时间排序
    const storiesResult = await db.collection('stories')
      .where({
        imageCollectionId: collectionId,
      })
      .orderBy('createTime', 'asc')
      .get();

    const stories = storiesResult.data || [];

    return {
      code: 0,
      msg: 'success',
      data: {
        collection,
        stories,
      },
    };
  } catch (error) {
    console.error('getCollectionDetail error:', error);
    return {
      code: -1,
      msg: error.message || '查询失败',
      data: null,
    };
  }
};