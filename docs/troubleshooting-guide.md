# Blockly Demo 难题与解决方案记录

## 1. Continuous Toolbox 插件兼容性问题

### 难题描述

使用最新版 Blockly (v13.0.0) 和 Continuous Toolbox 插件 (v7.0.9) 时，出现以下错误：

```
Unable to find [category][flyoutinflater] in the registry.
Uncaught Error: The RecyclableBlockFlyoutInflater is not registered.
```

### 原因分析

- 最新版 Blockly 和 Continuous Toolbox 插件不兼容
- Continuous Toolbox 插件需要特定的 Blockly 版本支持
- 插件的注册机制在不同版本中有变化

### 解决方案

降级到 extforge 使用的版本：
- Blockly: 9.3.3 (从 13.0.0 降级)
- @blockly/continuous-toolbox: 3.0.17 (从 7.0.9 降级)

### 实施步骤

1. 修改 package.json：
```json
{
  "dependencies": {
    "blockly": "9.3.3",
    "@blockly/continuous-toolbox": "3.0.17"
  }
}
```

2. 运行 `pnpm install` 安装依赖

3. 修改导入方式：
```javascript
// 使用旧版本的导入方式
import * as ContinuousToolboxPlugin from '@blockly/continuous-toolbox';

// 在 plugins 配置中直接使用插件类
plugins: {
  flyoutsVerticalToolbox: ContinuousToolboxPlugin.ContinuousFlyout,
  metricsManager: ContinuousToolboxPlugin.ContinuousMetrics,
  toolbox: ContinuousToolboxPlugin.ContinuousToolbox,
}
```

### 验证结果

- Continuous Toolbox 插件正常工作
- Flyout 可以连续滚动显示所有积木块
- 分类可以正常切换

---

## 2. Flyout 宽度变化问题

### 难题描述

Flyout 的宽度会因为积木块的内容变化而变化，导致界面不稳定。

### 原因分析

- Blockly 的 `VerticalFlyout.prototype.reflowInternal_` 方法会根据积木块的内容计算宽度
- 不同积木块的宽度不同，导致 Flyout 宽度变化
- 没有最大宽度限制

### 解决方案

使用 patch 修改 Blockly 的 `VerticalFlyout.prototype.reflowInternal_` 方法，限制 Flyout 的最大宽度。

### 实施步骤

1. 创建 flyoutWidth.js 文件：
```javascript
import * as Blockly from 'blockly/core';

export function patchFlyoutWidth(Blockly) {
  const originalReflowInternal = Blockly.VerticalFlyout.prototype.reflowInternal_;

  Blockly.VerticalFlyout.prototype.reflowInternal_ = function() {
    // 检查 workspace 是否存在
    if (!this.workspace_) {
      return;
    }

    // 调用原始方法
    originalReflowInternal.call(this);

    // 限制 Flyout 的最大宽度为 240px
    if (this.width_ > 240) {
      this.width_ = 240;
    }
  };
}
```

2. 在 blocklyInit.js 中应用 patch：
```javascript
import { patchFlyoutWidth } from './patches/flyoutWidth';
patchFlyoutWidth(Blockly);
```

3. 使用固定的缩放比例（0.8）避免 `getFlyoutScale` 方法的问题

### 验证结果

- Flyout 的宽度固定为 240px
- 不会因为积木块的内容变化而变化
- 界面更加稳定

---

## 3. 自定义积木定义问题

### 难题描述

使用 JavaScript 方式定义积木时，出现以下错误：

```
Uncaught TypeError: Cannot set properties of undefined (setting 'event_start')
```

### 原因分析

- `Blockly.Blocks` 对象未初始化
- 导入顺序错误
- 使用了错误的定义方式

### 尝试的解决方案

#### 方案 1：导入 'blockly/blocks'

```javascript
import 'blockly/blocks';
import * as Blockly from 'blockly/core';

Blockly.Blocks['event_start'] = {
  init: function() {
    // ...
  }
};
```

**结果**：仍然失败，`Blockly.Blocks` undefined

#### 方案 2：使用 JSON 格式定义

```javascript
import * as Blockly from 'blockly/core';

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
```

**结果**：成功，积木正常定义

### 最终解决方案

使用官方推荐的 JSON 格式（`Blockly.common.defineBlocksWithJsonArray`）定义积木。

### 实施步骤

1. 导入 Blockly：
```javascript
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
```

2. 使用 JSON 格式定义积木：
```javascript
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
```

3. 定义代码生成器：
```javascript
import gen from 'blockly/javascript';
const javascriptGenerator = gen.javascriptGenerator;

javascriptGenerator['event_start'] = function(block) {
  const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
  const code = `// 当开始时\n(async () => {\n${BLOCKS}})();\n`;
  return code;
};
```

### 验证结果

- 自定义积木正常定义
- 积木可以在工具箱中显示
- 代码生成器正常工作

---

## 4. 代码生成器问题 - 注释被错误渲染

### 难题描述

生成的代码中注释被错误渲染：

```
class=class="string">"comment">// 注释内容
```

### 原因分析

- 语法高亮函数使用正则表达式匹配不同元素
- 字符串的正则表达式会匹配注释 HTML 中的引号
- HTML 结构被破坏

### 解决方案

修改语法高亮函数，使用特殊标记包裹注释，避免后续替换影响。

### 实施步骤

1. 使用特殊标记包裹注释：
```javascript
const highlightCode = (code) => {
  let result = code;

  // 转义 HTML 特殊字符
  result = result.replace(/&/g, '&amp;');
  result = result.replace(/</g, '&lt;');
  result = result.replace(/>/g, '&gt;');

  // 高亮注释 - 使用特殊标记包裹
  const comments = /(\/\/.*$)/gm;
  result = result.replace(comments, (match) => {
    return `__COMMENT_START__${match}__COMMENT_END__`;
  });

  // 高亮字符串 - 检查是否在注释标记中
  const strings = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g;
  result = result.replace(strings, (match) => {
    if (match.includes('__COMMENT_START__') || match.includes('__COMMENT_END__')) {
      return match;
    }
    return `<span class="string">${match}</span>`;
  });

  // 高亮关键字 - 检查是否在注释标记中
  const keywords = /\b(const|let|var|function|return|if|else|for|while|async|await|class|new|this)\b/g;
  result = result.replace(keywords, (match) => {
    if (result.includes(`__COMMENT_START__${match}`) || result.includes(`${match}__COMMENT_END__`)) {
      return match;
    }
    return `<span class="keyword">${match}</span>`;
  });

  // 最后替换注释标记为实际的 HTML 标签
  result = result.replace(/__COMMENT_START__(.*?)__COMMENT_END__/g, (match, content) => {
    return `<span class="comment">${content}</span>`;
  });

  return result;
};
```

### 验证结果

- 注释正常渲染
- 字符串、关键字、数字等元素正常高亮
- HTML 结构正确

---

## 5. 函数定义积木问题

### 难题描述

函数定义积木无法生成自定义函数到生成的代码中。

### 原因分析

- 自定义 `workspaceToCode` 方法只生成事件积木的代码
- 函数定义积木的代码生成器不会直接返回代码
- 函数定义代码存储在 `definitions_` 对象中
- 没有调用 `finish` 方法处理 `definitions_` 对象

### 解决方案

修改 `workspaceToCode` 方法，生成函数定义积木的代码，并调用 `finish` 方法处理 `definitions_` 对象。

### 实施步骤

1. 修改 `workspaceToCode` 方法：
```javascript
javascriptGenerator.workspaceToCode = function(workspace) {
  // 初始化生成器
  javascriptGenerator.init(workspace);

  // 获取所有顶层积木
  const allBlocks = workspace.getTopBlocks(true);

  // 过滤出事件积木
  const eventBlocks = allBlocks.filter(v => !v.previousConnection && !v.outputConnection);

  // 过滤出函数定义积木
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

### 验证结果

- 函数定义积木可以生成自定义函数
- 函数定义代码放在事件代码前面
- 生成的代码结构正确

---

## 6. 语言包导入问题

### 难题描述

导入中文语言包时出现错误：

```
SyntaxError: The requested module '/node_modules/.vite/deps/blockly_msg_zh-hans.js?v=6b9940bd' does not provide an export named 'default'
```

### 原因分析

- 中文语言包的导出方式与预期不同
- 使用了错误的导入语法

### 解决方案

使用正确的导入语法：

```javascript
import * as zhMessages from 'blockly/msg/zh-hans';
Blockly.setLocale(zhMessages);
```

或者使用英文语言包：

```javascript
import * as En from 'blockly/msg/en';
Blockly.setLocale(En);
```

### 验证结果

- 语言包正常导入
- Blockly UI 显示正确的语言

---

## 7. Toolbox 分类样式问题

### 难题描述

使用 `categorystyle` 属性时出现警告：

```
Style "loops_category" must exist and contain a colour value
```

### 原因分析

- `categorystyle` 需要在主题中定义样式
- 使用 `categorystyle` 时没有定义对应的样式

### 解决方案

使用 `colour` 属性代替 `categorystyle`：

```javascript
{
  kind: 'category',
  name: 'Loops',
  colour: '#5CA65C',  // 直接使用颜色值
  contents: [
    { kind: 'block', type: 'controls_repeat_ext' },
  ],
}
```

### 验证结果

- 分类显示正确的颜色
- 不再出现样式警告

---

## 8. 渲染器配置问题

### 难题描述

自定义渲染器无法正常工作，积木块没有帽子形状。

### 原因分析

- 没有在 inject 之前注册自定义渲染器
- `ADD_START_HATS` 只对特定类型的积木生效

### 解决方案

在 inject 之前注册自定义渲染器，并确保积木块符合条件。

### 实施步骤

1. 创建自定义渲染器：
```javascript
class CustomConstantProvider extends Blockly.zelos.ConstantProvider {
  init() {
    super.init();
    this.ADD_START_HATS = true;
  }
}

class Renderer extends Blockly.zelos.Renderer {
  makeConstants_() {
    return new CustomConstantProvider();
  }
}

Blockly.blockRendering.register('custom_renderer', Renderer);
```

2. 在 inject 时使用自定义渲染器：
```javascript
Blockly.inject('blocklyDiv', {
  renderer: 'custom_renderer',
});
```

3. 确保积木块符合条件：
- 没有 `previousConnection`
- 没有 `outputConnection`
- 只有 `nextConnection`

### 验证结果

- 顶部没有接口的积木渲染为帽子形状
- 其他积木正常渲染

---

## 9. 积木块定义错误

### 难题描述

定义积木块时出现错误：

```
TypeError: Invalid block definition for type: colour_picker
```

### 原因分析

- 某些积木块类型在当前版本中不存在
- 使用了不支持的积木块类型

### 解决方案

移除不支持的积木块类型：

```javascript
// 移除颜色分类
{
  kind: 'category',
  name: 'Colour',
  categorystyle: 'colour_category',
  contents: [
    { kind: 'block', type: 'colour_picker' },  // 移除这个积木块
  ],
}
```

### 验证结果

- 不再出现积木块定义错误
- 工具箱正常显示

---

## 10. 动态分类问题

### 难题描述

使用 `custom: 'PROCEDURE'` 时，函数分类无法正常工作。

### 原因分析

- 动态分类需要特定的积木块类型支持
- 函数定义积木的代码生成器需要正确配置

### 解决方案

确保函数定义积木的代码生成器正确配置，并调用 `finish` 方法。

### 实施步骤

1. 使用动态分类：
```javascript
{
  kind: 'category',
  name: 'Functions',
  colour: '#9A5CA6',
  custom: 'PROCEDURE',  // 动态分类
}
```

2. 确保代码生成器正确配置：
```javascript
// 在 workspaceToCode 中生成函数定义积木的代码
for (let block of functionBlocks) {
  javascriptGenerator.blockToCode(block);
}

// 调用 finish 方法处理 definitions_ 对象
code = javascriptGenerator.finish(code);
```

### 验证结果

- 函数分类正常工作
- 可以创建自定义函数
- 函数定义代码正常生成

---

## 11. 工具箱按钮样式问题

### 难题描述

工具箱按钮（Flyout Button）的样式不符合 extForge 风格，需要修改按钮的圆角、背景、边距等样式。

### 原因分析

- Blockly 的 FlyoutButton 默认样式是圆角矩形，有较大的边距
- CSS 样式修改不够深入，无法控制按钮的创建过程
- 需要通过 patch 修改 FlyoutButton 的原型方法来深入修改样式

### 解决方案

使用 patch 修改 FlyoutButton 的原型方法，控制按钮的圆角半径、边距等参数。

### 实施步骤

1. 创建 flyoutButton.js 文件：
```javascript
import * as Blockly from 'blockly/core';

export default function patchFlyoutButton(Blockly) {
  // 修改按钮的圆角半径
  Blockly.FlyoutButton.BORDER_RADIUS = 4;  // 小圆角（4px）

  // 修改按钮的边距
  Blockly.FlyoutButton.TEXT_MARGIN_X = 8;  // 水平边距（默认是 10）
  Blockly.FlyoutButton.TEXT_MARGIN_Y = 4;  // 垂直边距（默认是 10）

  // 保存原始的 createDom 方法
  const originalCreateDom = Blockly.FlyoutButton.prototype.createDom;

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
}
```

2. 在 blocklyInit.js 中应用 patch：
```javascript
import patchFlyoutButton from './patches/flyoutButton';
patchFlyoutButton(Blockly);
```

3. 在 CSS 中设置按钮的背景和边框样式：
```css
.blockly-wrapper .blocklyFlyoutButtonBackground {
  fill: transparent !important;
  stroke: #e5e5e5 !important;
  stroke-width: 1px !important;
}

.blockly-wrapper .blocklyFlyoutButton:hover .blocklyFlyoutButtonBackground {
  fill: rgba(0, 0, 0, 0.04) !important;
  stroke: #c1c1c1 !important;
}
```

### 验证结果

- 工具箱按钮有 4px 的圆角
- 按钮背景是透明的
- 按钮边距更紧凑
- 符合 extForge 风格

---

## 12. 工具箱分类样式问题

### 难题描述

工具箱分类（Toolbox Category）的样式不符合 extForge 风格，需要添加颜色气泡、移除 ICON 元素、修改选中效果等样式。

### 原因分析

- Blockly 的 ToolboxCategory 默认样式没有颜色气泡
- CSS 样式修改不够深入，无法控制分类的创建过程
- ICON 元素（TreeIcon）无法通过 CSS 完全隐藏
- 需要通过 patch 修改 ToolboxCategory 的原型方法来深入修改样式

### 解决方案

使用 patch 修改 ToolboxCategory 的原型方法，添加颜色气泡、移除 ICON 元素、修改选中效果。

### 实施步骤

1. 创建 toolboxCategory.js 文件：
```javascript
import * as Blockly from 'blockly/core';

export default function patchToolboxCategory(Blockly) {
  const OriginalToolboxCategory = Blockly.ToolboxCategory;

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
          this.bubbleDiv_.style.top = '0';
          this.bubbleDiv_.style.left = '0';
          this.bubbleDiv_.style.width = '128px';
          this.bubbleDiv_.style.height = '24px';
          this.bubbleDiv_.style.borderRadius = '0';
        } else {
          // 正常状态：颜色气泡恢复为小气泡
          this.bubbleDiv_.style.top = '6px';
          this.bubbleDiv_.style.left = '4px';
          this.bubbleDiv_.style.width = '12px';
          this.bubbleDiv_.style.height = '12px';
          this.bubbleDiv_.style.borderRadius = '4px';
        }
      }
    }
  }

  Blockly.registry.register(
    Blockly.registry.Type.TOOLBOX_ITEM,
    Blockly.ToolboxCategory.registrationName,
    CustomToolboxCategory,
    true
  );
}
```

2. 在 blocklyInit.js 中应用 patch：
```javascript
import patchToolboxCategory from './patches/toolboxCategory';
patchToolboxCategory(Blockly);
```

3. 在 CSS 中设置分类的样式：
```css
.blockly-wrapper .blocklyToolboxCategory {
  width: 128px;
  position: relative;
  padding: 0;
}

.blockly-wrapper .blocklyTreeRow {
  padding: 0 !important;
  margin: 0 !important;
  height: 24px;
  display: flex;
  align-items: center;
}

.blockly-wrapper .blocklyTreeLabel {
  font-family: 'Segoe UI', system-ui, sans-serif !important;
  font-weight: 500 !important;
  font-size: 14px !important;
  margin-left: 16px !important;
  transition: 0.3s cubic-bezier(0, 0, 0.3, 1) !important;
  z-index: 2;
  color: #333 !important;
}

.blockly-wrapper .blocklyTreeSelected .blocklyTreeLabel {
  margin-left: 4px !important;
  font-weight: 700 !important;
}

.blockly-wrapper .categoryBubble {
  position: absolute;
  top: 6px;
  left: 4px;
  width: 12px;
  height: 12px;
  border-radius: 4px;
  box-sizing: border-box;
  border: 1px solid rgba(0, 0, 0, 0.5);
  transition: 0.3s cubic-bezier(0, 0, 0.3, 1);
  z-index: 1;
}

.blockly-wrapper .blocklyTreeSelected .categoryBubble {
  top: 0;
  left: 0;
  width: 128px;
  height: 24px;
  border-radius: 0;
  border-color: rgba(0, 0, 0, 0.25);
  border-left: none;
}
```

### 验证结果

- 工具箱分类有颜色气泡
- ICON 元素完全移除
- 选中时颜色气泡变成背景条
- 标签向左移动，字体变粗
- 符合 extForge 风格

---

## 总结

在开发 Blockly Demo 的过程中，遇到了多个难题，主要集中在以下几个方面：

1. **版本兼容性**：Blockly 和插件版本不兼容，需要降级到稳定版本
2. **导入顺序**：Blockly 的导入顺序很重要，必须先导入 'blockly/blocks'
3. **定义方式**：使用官方推荐的 JSON 格式定义积木更可靠
4. **代码生成**：理解 Blockly 的代码生成机制，正确处理 definitions_ 对象
5. **渲染器配置**：理解渲染器的工作原理，正确配置 ADD_START_HATS
6. **语法高亮**：使用特殊标记包裹注释，避免后续替换影响
7. **样式修改**：通过 patch 修改原型方法，深入控制样式和元素创建

这些难题的解决过程加深了对 Blockly 的理解，为后续开发提供了宝贵的经验。