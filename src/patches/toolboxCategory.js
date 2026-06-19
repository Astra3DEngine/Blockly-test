// Patch Toolbox Category 样式 - extForge 风格（添加颜色气泡）
export default function patchToolboxCategory(Blockly) {
  // 保存原始的 ToolboxCategory 类
  const OriginalToolboxCategory = Blockly.ToolboxCategory;

  // 创建自定义的 ToolboxCategory 类
  class CustomToolboxCategory extends OriginalToolboxCategory {
    /**
     * 构造函数
     * @override
     */
    constructor(categoryDef, toolbox, opt_parent) {
      super(categoryDef, toolbox, opt_parent);
    }

    /**
     * 创建分类的 DOM 元素
     * @override
     */
    createDom() {
      // 调用父类的 createDom 方法
      super.createDom();

      // 移除 ICON 容器 - extForge 风格
      this.removeIconContainer();

      // 创建颜色气泡元素
      this.createCategoryBubble();

      return this.rowDiv_;
    }

    /**
     * 移除 ICON 容器 - extForge 风格
     */
    removeIconContainer() {
      // 查找所有可能的 ICON 元素
      const iconElements = [
        '.blocklyToolboxCategoryIcon',
        '.blocklyTreeIcon',
        '.blocklyTreeIconOpen',
        '.blocklyTreeIconClosed',
        '.blocklyTreeRowContentContainer' // 可能包含 ICON 的容器
      ];

      // 移除所有找到的 ICON 元素
      iconElements.forEach(selector => {
        const element = this.rowDiv_.querySelector(selector);
        if (element) {
          element.remove();
        }
      });
    }

    /**
     * 创建颜色气泡元素 - extForge 风格
     */
    createCategoryBubble() {
      // 创建颜色气泡 div
      const bubbleDiv = document.createElement('div');
      bubbleDiv.className = 'categoryBubble';

      // 设置颜色气泡的背景颜色（只有这个需要 JavaScript 设置，其他样式由 CSS 控制）
      if (this.colour_) {
        bubbleDiv.style.backgroundColor = this.colour_;
      }

      // 将颜色气泡添加到 rowDiv 中
      this.rowDiv_.appendChild(bubbleDiv);

      // 保存颜色气泡的引用
      this.bubbleDiv_ = bubbleDiv;
    }

    /**
     * 设置选状态
     * @override
     */
    setSelected(isSelected) {
      // 调用父类的 setSelected 方法
      super.setSelected(isSelected);

      // 不需要在这里设置样式，CSS 会自动处理选中状态的样式变化
      // CSS 中的 .blocklyTreeSelected .categoryBubble 会自动应用选中状态的样式
    }
  }

  // 注册自定义的 ToolboxCategory 类
  Blockly.registry.register(
    Blockly.registry.Type.TOOLBOX_ITEM,
    Blockly.ToolboxCategory.registrationName,
    CustomToolboxCategory,
    true // 覆盖默认的 ToolboxCategory
  );
}