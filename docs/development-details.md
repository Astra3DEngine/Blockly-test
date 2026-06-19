# Blockly Demo 开发细节记录

## 项目结构

```
a3de-blockly test/
├── src/
│   ├── components/
│   │   ├── BlocklyComponent.jsx      # Blockly 编辑器组件
│   │   ├── BlocklyComponent.css      # Blockly 编辑器样式
│   │   ├── CodePreview.jsx           # 代码预览组件
│   │   └── CodePreview.css          # 代码预览样式
│   ├── patches/
│   │   ├── flyoutWidth.js            # Flyout 宽度限制 patch
│   │   ├── renderer.js               # 自定义渲染器 patch
│   │   ├── flyoutButton.js           # Flyout Button 样式修改 patch
│   │   └── toolboxCategory.js        # Toolbox Category 样式修改 patch
│   ├── blocks.js                     # 自定义积木定义
│   ├── blocklyInit.js                # Blockly 初始化
│   ├── javascriptGenerator.js        # JavaScript 代码生成器
│   ├── toolbox.js                    # 工具箱配置
│   ├── App.jsx                       # 主应用组件
│   ├── App.css                       # 主应用样式
│   ├── index.css                     # 全局样式
│   └── main.jsx                      # 应用入口
├── docs/
│   ├── development-process.md        # 开发过程记录
│   ├── development-details.md        # 开发细节记录
│   ├── development-principles.md     # 开发原理记录
│   ├── troubleshooting-guide.md      # 难题与解决方案记录
│   └── github-actions-guide.md       # GitHub Actions 配置指南
├── package.json                      # 项目配置
├── vite.config.js                    # Vite 配置
└── index.html                        # HTML 入口
```

## 关键文件详解

### 1. BlocklyComponent.jsx

**功能**：Blockly 编辑器组件，负责初始化 Blockly workspace 和配置 Continuous Toolbox 插件。

**关键代码**：
```javascript
// 初始化 Blockly workspace，配置 Continuous Toolbox 插件
workspaceRef.current = Blockly.inject(blocklyDivRef.current, {
  toolbox: toolbox,
  renderer: 'custom_renderer',  // 使用自定义渲染器
  plugins: {
    flyoutsVerticalToolbox: 'ContinuousFlyout',
    metricsManager: 'ContinuousMetrics',
    toolbox: 'ContinuousToolbox',
  },
});
```

**注意事项**：
- 必须在 inject 之前注册 Continuous Toolbox 插件
- 必须在 inject 之前应用 Flyout 宽度限制 patch
- 必须在 inject 之前注册自定义渲染器

### 2. blocks.js

**功能**：定义自定义积木（事件积木）和代码生成器。

**关键代码**：
```javascript
// 使用 JSON 格式定义头积木
Blockly.common.defineBlocksWithJsonArray([
  {
    type: 'event_start',
    message0: '当开始时 %1 %2',
    args0: [
      { type: 'input_dummy' },
      { type: 'input_statement', name: 'BLOCKS' },
    ],
    inputsInline: true,
    colour: '#FFAB19',
  },
]);

// 定义代码生成器
javascriptGenerator['event_start'] = function(block) {
  const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
  const code = `// 当开始时\n(async () => {\n${BLOCKS}})();\n`;
  return code;
};
```

**注意事项**：
- 头积木必须有 input_statement 输入（C 形槽）
- 头积木不能有 previousStatement 和 nextStatement 属性
- 使用 statementToCode 方法获取连接在 C 形槽中的积木的代码

### 3. javascriptGenerator.js

**功能**：自定义 JavaScript 代码生成器，只生成事件积木和函数定义积木的代码。

**关键代码**：
```javascript
javascriptGenerator.workspaceToCode = function(workspace) {
  javascriptGenerator.init(workspace);

  const allBlocks = workspace.getTopBlocks(true);
  const eventBlocks = allBlocks.filter(v => !v.previousConnection && !v.outputConnection);
  const functionBlocks = allBlocks.filter(v =>
    v.type === 'procedures_defnoreturn' || v.type === 'procedures_defreturn'
  );

  // 生成函数定义代码（不直接添加到 code 字符串）
  for (let block of functionBlocks) {
    javascriptGenerator.blockToCode(block);
  }

  // 生成事件积木代码
  let code = '';
  for (let block of eventBlocks) {
    code += javascriptGenerator.blockToCode(block);
  }

  // 调用 finish 方法处理 definitions_ 对象
  code = javascriptGenerator.finish(code);

  return code;
};
```

**注意事项**：
- 函数定义积木的代码会存储在 definitions_ 对象中
- 必须调用 finish 方法处理 definitions_ 对象
- 事件积木的代码会直接返回

### 4. renderer.js

**功能**：自定义渲染器，让顶部没有接口的积木渲染为弧形（帽子形状）。

**关键代码**：
```javascript
class CustomConstantProvider extends Blockly.zelos.ConstantProvider {
  init() {
    super.init();
    this.ADD_START_HATS = true;  // 让顶部没有接口的积木渲染为帽子形状
  }
}

class Renderer extends Blockly.zelos.Renderer {
  makeConstants_() {
    return new CustomConstantProvider();
  }
}
```

**注意事项**：
- ADD_START_HATS 只对顶部没有 previousConnection 且没有 outputConnection 的积木生效
- 函数定义积木有 outputConnection，所以不会被渲染为帽子形状

### 6. flyoutWidth.js

**功能**：限制 Flyout 的最大宽度，避免 Flyout 宽度变化。

**关键代码**：
```javascript
Blockly.VerticalFlyout.prototype.reflowInternal_ = function() {
  // 原始逻辑...

  // 限制 Flyout 的最大宽度为 240px
  if (this.width_ > 240) {
    this.width_ = 240;
  }
};
```

**注意事项**：
- 必须在 Blockly inject 之前应用 patch
- 使用固定的缩放比例（0.8）避免 getFlyoutScale 方法的问题

### 7. flyoutButton.js

**功能**：修改工具箱按钮（Flyout Button）的样式，包括圆角半径、边距等参数。

**关键代码**：
```javascript
// 修改按钮的圆角半径
Blockly.FlyoutButton.BORDER_RADIUS = 4;  // 小圆角（4px）

// 修改按钮的边距
Blockly.FlyoutButton.TEXT_MARGIN_X = 8;  // 水平边距（默认是 10）
Blockly.FlyoutButton.TEXT_MARGIN_Y = 4;  // 垂直边距（默认是 10）

// 重写 createDom 方法
Blockly.FlyoutButton.prototype.createDom = function() {
  // 调用原始方法
  originalCreateDom.call(this);

  // 修改按钮的圆角半径
  if (this.svgGroup_) {
    const background = this.svgGroup_.querySelector('.blocklyFlyoutButtonBackground');
    if (background) {
      background.setAttribute('rx', '4');  // 设置圆角半径为 4px
      background.setAttribute('ry', '4');
    }
  }

  return this.svgGroup_;
};
```

**注意事项**：
- 必须在 Blockly inject 之前应用 patch
- 修改 BORDER_RADIUS 和 TEXT_MARGIN_X/Y 可以控制按钮的圆角和边距
- 重写 createDom 方法可以深入控制按钮的 DOM 创建过程

### 8. toolboxCategory.js

**功能**：修改工具箱分类（Toolbox Category）的样式，添加颜色气泡、移除 ICON 元素、修改选中效果。

**关键代码**：
```javascript
class CustomToolboxCategory extends OriginalToolboxCategory {
  createDom() {
    super.createDom();

    // 创建颜色气泡元素
    this.createCategoryBubble();

    // 移除 ICON 元素
    this.removeIcon();

    return this.rowDiv_;
  }

  createCategoryBubble() {
    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'categoryBubble';

    if (this.colour_) {
      bubbleDiv.style.backgroundColor = this.colour_;
    }

    this.rowDiv_.appendChild(bubbleDiv);
    this.bubbleDiv_ = bubbleDiv;
  }

  removeIcon() {
    const iconElements = [
      '.blocklyToolboxCategoryIcon',
      '.blocklyTreeIcon',
      '.blocklyTreeIconOpen',
      '.blocklyTreeIconClosed',
    ];

    iconElements.forEach(selector => {
      const element = this.rowDiv_.querySelector(selector);
      if (element) {
        element.remove();
      }
    });
  }

  setSelected(isSelected) {
    super.setSelected(isSelected);

    if (this.bubbleDiv_) {
      if (isSelected) {
        // 选中状态：颜色气泡变成背景条
        this.bubbleDiv_.style.width = '128px';
        this.bubbleDiv_.style.height = '24px';
        this.bubbleDiv_.style.borderRadius = '0';
      } else {
        // 正常状态：颜色气泡恢复为小气泡
        this.bubbleDiv_.style.width = '12px';
        this.bubbleDiv_.style.height = '12px';
        this.bubbleDiv_.style.borderRadius = '4px';
      }
    }
  }
}
```

**注意事项**：
- 必须在 Blockly inject 之前应用 patch
- 使用 Blockly.registry.register 注册自定义 ToolboxCategory 类
- 颜色气泡是一个 div 元素，通过 JavaScript 动态创建
- ICON 元素通过 JavaScript 从 DOM 中移除，比 CSS 隐藏更彻底
- 选中效果通过修改颜色气泡的样式实现

### 9. CodePreview.jsx

**功能**：代码预览组件，显示生成的 JavaScript 代码，支持语法高亮和复制功能。

**关键代码**：
```javascript
const highlightCode = (code) => {
  // 使用特殊标记包裹注释，避免后续替换影响
  result = result.replace(comments, (match) => {
    return `__COMMENT_START__${match}__COMMENT_END__`;
  });

  // 高亮字符串、关键字、数字、函数调用...

  // 最后替换注释标记为实际的 HTML 标签
  result = result.replace(/__COMMENT_START__(.*?)__COMMENT_END__/g, (match, content) => {
    return `<span class="comment">${content}</span>`;
  });

  return result;
};
```

**注意事项**：
- 使用特殊标记包裹注释，避免字符串的正则表达式匹配注释 HTML 中的引号
- 检查是否在注释标记中，避免重复高亮

## 工具箱配置

### toolbox.js

**功能**：定义工具箱分类和积木块。

**关键代码**：
```javascript
const toolbox = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Events',
      colour: '#FFAB19',
      contents: [
        { kind: 'block', type: 'event_start' },
        { kind: 'block', type: 'event_key_pressed' },
        { kind: 'block', type: 'event_clicked' },
      ],
    },
    {
      kind: 'category',
      name: 'Functions',
      colour: '#9A5CA6',
      custom: 'PROCEDURE',  // 动态分类，由 Blockly 自动生成函数相关积木
    },
  ],
};
```

**注意事项**：
- custom: 'PROCEDURE' 是动态分类，由 Blockly 自动生成函数相关积木
- custom: 'VARIABLE' 是动态分类，由 Blockly 自动生成变量相关积木