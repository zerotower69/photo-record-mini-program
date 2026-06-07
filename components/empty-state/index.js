Component({
  options: {
    styleIsolation: 'shared',
  },
  properties: {
    /** 图标文字（emoji 或 t-icon name） */
    icon: {
      type: String,
      value: '📭',
    },
    /** 标题文字 */
    title: {
      type: String,
      value: '暂无内容',
    },
    /** 描述文字 */
    description: {
      type: String,
      value: '',
    },
    /** 操作按钮文字，不传则不显示按钮 */
    actionText: {
      type: String,
      value: '',
    },
  },
  methods: {
    onAction() {
      this.triggerEvent('action');
    },
  },
});
