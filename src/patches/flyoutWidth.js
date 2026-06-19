// Patch Blockly to fix Flyout width
// 限制 Flyout 的最大宽度，防止因为积木块内容变化而改变宽度

export default (Blockly) => {
  // 修改 VerticalFlyout 的 reflowInternal_ 方法
  Blockly.VerticalFlyout.prototype.reflowInternal_ = function () {
    // 检查 workspace 是否存在
    if (!this.workspace_) {
      return;
    }

    // 使用固定的缩放比例，避免 getFlyoutScale 方法的问题
    this.workspace_.scale = 0.8;
    let flyoutWidth = 0;
    const blocks = this.workspace_.getTopBlocks(false);
    
    // 确保 blocks 数组存在
    if (!blocks || blocks.length === 0) {
      flyoutWidth = 200;
    } else {
      for (let i = 0, block; (block = blocks[i]); i++) {
        let width = block.getHeightWidth().width;
        if (block.outputConnection) {
          width -= this.tabWidth_;
        }
        flyoutWidth = Math.max(flyoutWidth, width);
      }
    }
    
    // 确保 buttons_ 数组存在
    if (this.buttons_ && this.buttons_.length > 0) {
      for (let i = 0, button; (button = this.buttons_[i]); i++) {
        flyoutWidth = Math.max(flyoutWidth, button.width);
      }
    }
    
    flyoutWidth += this.MARGIN * 1.5 + this.tabWidth_;
    flyoutWidth *= this.workspace_.scale;
    flyoutWidth += Blockly.Scrollbar.scrollbarThickness;

    // 限制 Flyout 的最大宽度为 240px
    flyoutWidth = Math.min(flyoutWidth, 240);

    if (this.width_ !== flyoutWidth) {
      if (blocks && blocks.length > 0) {
        for (let i = 0, block; (block = blocks[i]); i++) {
          if (this.rectMap_.has(block)) {
            this.moveRectToBlock_(this.rectMap_.get(block), block);
          }
        }
      }

      if (
        this.targetWorkspace &&
        this.targetWorkspace.toolboxPosition === this.toolboxPosition_ &&
        this.toolboxPosition_ === Blockly.utils.toolbox.Position.LEFT &&
        !this.targetWorkspace.getToolbox()
      ) {
        this.targetWorkspace.translate(
          this.targetWorkspace.scrollX + flyoutWidth,
          this.targetWorkspace.scrollY
        );
      }

      this.width_ = flyoutWidth;
      this.position();
      if (this.targetWorkspace) {
        this.targetWorkspace.resizeContents();
        this.targetWorkspace.recordDragTargets();
      }
    }
  };
};