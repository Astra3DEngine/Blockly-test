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
│   └── development-principles.md     # 开发原理记录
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

### 5. flyoutWidth.js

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

### 6. CodePreview.jsx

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