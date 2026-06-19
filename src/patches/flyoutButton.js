// Patch Flyout Button 样式 - VSCode 风格（扁平、透明背景、小圆角）
export default function patchFlyoutButton(Blockly) {
  const Svg = Blockly.utils.Svg;
  const dom = Blockly.utils.dom;
  const parsing = Blockly.utils.parsing;
  const style = Blockly.utils.style;

  // 修改 FlyoutButton 的 BORDER_RADIUS 常量，设置为 4（小圆角）
  Blockly.FlyoutButton.BORDER_RADIUS = 4;

  // 修改 FlyoutButton 的边距常量，使其更紧凑
  Blockly.FlyoutButton.TEXT_MARGIN_X = 8; // 水平边距（默认是 10）
  Blockly.FlyoutButton.TEXT_MARGIN_Y = 4; // 垂直边距（默认是 10）

  // 重写 createDom 方法，修改按钮的创建过程
  Blockly.FlyoutButton.prototype.createDom = function() {
    let cssClass = this.isLabel_ ? 'blocklyFlyoutLabel' : 'blocklyFlyoutButton';
    if (this.cssClass_) {
      cssClass += ' ' + this.cssClass_;
    }

    // 创建 SVG 组
    this.svgGroup_ = dom.createSvgElement(
      Svg.G,
      {'class': cssClass},
      this.workspace.getCanvas()
    );

    // 创建背景矩形 - VSCode 风格（透明背景、小圆角）
    const rect = dom.createSvgElement(
      Svg.RECT,
      {
        'class': this.isLabel_ ? 'blocklyFlyoutLabelBackground' :
                                 'blocklyFlyoutButtonBackground',
        'rx': 4, // 小圆角（VSCode 风格）
        'ry': 4, // 小圆角（VSCode 风格）
      },
      this.svgGroup_
    );

    // 创建文本元素
    const svgText = dom.createSvgElement(
      Svg.TEXT,
      {
        'class': this.isLabel_ ? 'blocklyFlyoutLabelText' : 'blocklyText',
        'x': 0,
        'y': 0,
        'text-anchor': 'middle',
      },
      this.svgGroup_
    );

    // 设置文本内容
    let text = parsing.replaceMessageReferences(this.text_);
    if (this.workspace.RTL) {
      // 强制 RTL 文本
      text += '\u200F';
    }
    svgText.textContent = text;

    // 如果是标签，订阅主题颜色
    if (this.isLabel_) {
      this.svgText_ = svgText;
      this.workspace.getThemeManager().subscribe(
        this.svgText_,
        'flyoutForegroundColour',
        'fill'
      );
    }

    // 计算文本尺寸
    const fontSize = style.getComputedStyle(svgText, 'fontSize');
    const fontWeight = style.getComputedStyle(svgText, 'fontWeight');
    const fontFamily = style.getComputedStyle(svgText, 'fontFamily');
    this.width = dom.getFastTextWidthWithSizeString(
      svgText,
      fontSize,
      fontWeight,
      fontFamily
    );
    const fontMetrics =
      dom.measureFontMetrics(text, fontSize, fontWeight, fontFamily);
    this.height = fontMetrics.height;

    // 如果不是标签，添加边距（VSCode 风格：更紧凑）
    if (!this.isLabel_) {
      this.width += 2 * Blockly.FlyoutButton.TEXT_MARGIN_X; // 左右边距
      this.height += 2 * Blockly.FlyoutButton.TEXT_MARGIN_Y; // 上下边距
    }

    // 设置矩形尺寸
    rect.setAttribute('width', String(this.width));
    rect.setAttribute('height', String(this.height));

    // 设置文本位置（居中）
    svgText.setAttribute('x', String(this.width / 2));
    svgText.setAttribute(
      'y',
      String(
        this.height / 2 - fontMetrics.height / 2 + fontMetrics.baseline
      )
    );

    // 更新变换
    this.updateTransform_();

    // 绑定鼠标事件
    this.onMouseUpWrapper_ = Blockly.browserEvents.conditionalBind(
      this.svgGroup_,
      'pointerup',
      this,
      this.onMouseUp_
    );

    return this.svgGroup_;
  };
}