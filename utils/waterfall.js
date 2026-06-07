// ========================================
// 瀑布流列高计算工具
// 双列布局，每次将新卡片分配到较矮的列
// ========================================

/**
 * Waterfall 类 - 维护左右列高度，为每张卡片分配最优列
 *
 * @example
 * const waterfall = new Waterfall(340); // 列宽 340rpx
 * const { column, top } = waterfall.add(200); // 分配高度 200rpx 的卡片
 * // column: 0=左列, 1=右列
 * // top: 该列当前累积高度（卡片在列中的偏移位置）
 */
class Waterfall {
  /**
   * @param {number} columnWidth - 列宽（rpx），用于图片高度计算参考
   */
  constructor(columnWidth) {
    this.leftHeight = 0;
    this.rightHeight = 0;
    this.columnWidth = columnWidth;
  }

  /**
   * 添加一个 item，分配到较矮的列
   * @param {number} itemHeight - 卡片高度（rpx）
   * @returns {{ column: number, top: number }}
   */
  add(itemHeight) {
    const column = this.leftHeight <= this.rightHeight ? 0 : 1;
    const top = column === 0 ? this.leftHeight : this.rightHeight;
    if (column === 0) {
      this.leftHeight += itemHeight;
    } else {
      this.rightHeight += itemHeight;
    }
    return { column, top };
  }

  /**
   * 重置瀑布流（下拉刷新时调用）
   */
  reset() {
    this.leftHeight = 0;
    this.rightHeight = 0;
  }

  /**
   * 获取两列中较高的高度
   * @returns {number}
   */
  get maxHeight() {
    return Math.max(this.leftHeight, this.rightHeight);
  }
}

export { Waterfall };