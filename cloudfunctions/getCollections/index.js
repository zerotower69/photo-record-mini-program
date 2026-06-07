// ========================================
// 云函数 - getCollections
// 查询图片集数据，聚合简介故事，支持分页和筛选
// 返回格式: { code: number, msg: string, data: any }
// ========================================

const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

/**
 * 获取图片集列表
 * @param {Object} event
 * @param {number} event.pageSize - 每页数量，默认 20
 * @param {number} event.pageNum  - 页码，从 1 开始，默认 1
 * @param {string} [event.tagId]  - 标签 ID 筛选
 * @param {string} [event.groupId] - 分组 ID 筛选
 * @param {string} [event.keyword] - 标题关键词搜索
 * @returns {Object} { code, msg, data: { list, total, hasMore } }
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const {
    pageSize = 20,
    pageNum = 1,
    tagId,
    groupId,
    keyword,
  } = event;

  // 非微信环境调用时 OPENID 可能为空（如 CLI 测试），返回空数组
  if (!OPENID) {
    return {
      code: 0,
      msg: 'success',
      data: {
        list: [],
        total: 0,
        hasMore: false,
      },
    };
  }

  try {
    // 构建查询条件
    const where = { _openid: OPENID };

    if (tagId) {
      where.tagIds = _.in([tagId]);
    }

    if (groupId) {
      where.groupIds = _.in([groupId]);
    }

    if (keyword) {
      where.title = db.RegExp({
        regexp: keyword,
        options: 'i',
      });
    }

    // 查询总数
    const countResult = await db.collection('image_collections')
      .where(where)
      .count();
    const total = countResult.total;

    // 分页查询
    const skip = (pageNum - 1) * pageSize;
    const collectionsResult = await db.collection('image_collections')
      .where(where)
      .orderBy('createTime', 'desc')
      .skip(skip)
      .limit(pageSize)
      .get();

    const collections = collectionsResult.data;

    // 聚合简介故事预览
    const list = await Promise.all(
      collections.map(async (collection) => {
        let introStoryPreview = null;

        if (collection.introStoryId) {
          try {
            const storyResult = await db.collection('stories')
              .doc(collection.introStoryId)
              .get();
            const story = storyResult.data;
            if (story && story.content) {
              introStoryPreview = story.content.length > 50
                ? story.content.substring(0, 50) + '...'
                : story.content;
            }
          } catch (e) {
            // 简介故事不存在或已删除，忽略
            introStoryPreview = null;
          }
        }

        return {
          ...collection,
          introStoryPreview,
        };
      }),
    );

    const hasMore = skip + collections.length < total;

    return {
      code: 0,
      msg: 'success',
      data: {
        list,
        total,
        hasMore,
      },
    };
  } catch (error) {
    console.error('getCollections error:', error);
    return {
      code: -1,
      msg: error.message || '查询失败',
      data: null,
    };
  }
};