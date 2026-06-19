# Blockly Demo 开发原理记录

## Blockly 基础原理

### 1. Blockly 架构

Blockly 是一个基于 Web 的可视化编程工具，由 Google 开发。它通过图形化代码块的方式，让用户无需掌握传统编程语法即可构建程序逻辑。

**核心组件**：
- **Workspace**：工作区，用户拖拽积木块的区域
- **Block**：积木块，表示一个代码单元
- **Connection**：连接，积木块之间的连接点
- **Toolbox**：工具箱，包含所有可用的积木块
- **Generator**：代码生成器，将积木块转换为代码

### 2. 积木块类型

Blockly 有三种类型的积木块：

#### 2.1 值积木（Value Blocks）
- 有 outputConnection（输出连接）
- 可以连接到其他积木块的输入连接
- 表示一个值或表达式

#### 2.2 语句积木（Statement Blocks）
- 有 previousConnection（前连接）和 nextConnection（后连接）
- 可以垂直堆叠
- 表示一个语句或操作

#### 2.3 头积木（Hat Blocks）
- 没有 previousConnection 和 outputConnection
- 只有 nextConnection（后连接）
- 表示一个事件或程序的起点
- 可以渲染为帽子形状（弧形顶部）

### 3. 连接类型

Blockly 有四种连接类型：

#### 3.1 Output Connection（输出连接）
- 值积木的输出连接
- 传递积木块的值（表达式）到其他积木块

#### 3.2 Input Value Connection（输入值连接）
- 接收值积木的输出连接
- 用于接收值或表达式

#### 3.3 Previous Statement Connection（前连接）
- 语句积木的顶部连接
- 用于垂直堆叠积木块

#### 3.4 Next Statement Connection（后连接）
- 语句积木的底部连接
- 用于垂直堆叠积木块

### 4. 输入类型

Blockly 有三种输入类型：

#### 4.1 Input Value（输入值）
- 接收值积木的输出连接
- 用于接收值或表达式

#### 4.2 Input Statement（输入语句）
- 接收语句积木的前连接
- 用于嵌套语句积木（C 形槽）

#### 4.3 Input Dummy（虚拟输入）
- 不接收连接
- 用于添加字段或文本

## Continuous Toolbox 插件原理

### 1. Continuous Toolbox 概述

Continuous Toolbox 是一个 Blockly 插件，提供连续滚动的工具箱。所有分类的积木块都在一个 flyout 中显示，用户可以通过滚动或点击分类名称来查找积木块。

### 2. Continuous Toolbox 架构

**核心组件**：
- **ContinuousToolbox**：自定义工具箱类
- **ContinuousFlyout**：自定义 flyout 类
- **ContinuousMetrics**：自定义 metrics 类

### 3. Continuous Toolbox 配置

```javascript
// 注册 Continuous Toolbox 插件
import * as ContinuousToolboxPlugin from '@blockly/continuous-toolbox';

// 在 inject 时配置
Blockly.inject('blocklyDiv', {
  plugins: {
    flyoutsVerticalToolbox: 'ContinuousFlyout',
    metricsManager: 'ContinuousMetrics',
    toolbox: 'ContinuousToolbox',
  },
});
```

**注意事项**：
- 必须在 inject 之前导入 Continuous Toolbox 插件
- 必须在 plugins 配置中指定正确的类名

## 代码生成原理

### 1. 代码生成器架构

Blockly 的代码生成器是一个将积木块转换为代码的系统。每个积木块都有一个对应的代码生成器函数，定义了该积木块生成的代码。

**核心组件**：
- **Generator**：代码生成器类
- **blockToCode**：将单个积木块转换为代码
- **workspaceToCode**：将整个工作区转换为代码
- **definitions_**：存储函数定义代码的对象

### 2. 代码生成流程

#### 2.1 初始化（init）
- 创建变量名数据库
- 初始化 definitions_ 对象
- 初始化函数名数据库

#### 2.2 生成代码（blockToCode）
- 调用积木块的代码生成器函数
- 生成代码字符串
- 将函数定义代码存储在 definitions_ 对象中

#### 2.3 完成生成（finish）
- 处理 definitions_ 对象中的函数定义代码
- 将函数定义代码添加到生成的代码中
- 返回最终的代码字符串

### 3. 代码生成器方法

#### 3.1 valueToCode
- 获取连接到输入值连接的积木块的代码
- 返回代码字符串和操作顺序

#### 3.2 statementToCode
- 获取连接到输入语句连接的积木块的代码
- 返回代码字符串（已缩进）

#### 3.3 getFieldValue
- 获取积木块的字段值
- 返回字段值字符串

### 4. 函数定义积木的代码生成

函数定义积木（`procedures_defnoreturn` 和 `procedures_defreturn`）的代码生成器不会直接返回代码，而是将代码存储在 `definitions_` 对象中。

**原理**：
```javascript
// 函数定义积木的代码生成器
javascriptGenerator['procedures_defnoreturn'] = function(block) {
  // 生成函数定义代码
  const funcName = block.getFieldValue('NAME');
  const args = block.getVars();
  const statements = javascriptGenerator.statementToCode(block, 'STACK');

  const code = `function ${funcName}(${args.join(', ')}) {\n${statements}}\n`;

  // 将函数定义代码存储在 definitions_ 对象中
  javascriptGenerator.definitions_[funcName] = code;

  // 不返回代码（因为代码已经存储在 definitions_ 对象中）
  return '';
};
```

**注意事项**：
- 函数定义积木的代码生成器返回空字符串
- 函数定义代码存储在 definitions_ 对象中
- 必须调用 finish 方法处理 definitions_ 对象

## 自定义渲染器原理

### 1. 渲染器架构

Blockly 的渲染器是一个将积木块渲染为 SVG 图形的系统。每个渲染器都定义了积木块的形状、颜色和样式。

**核心组件**：
- **Renderer**：渲染器类
- **ConstantProvider**：常量提供者，定义积木块的形状和样式
- **PathObject**：路径对象，定义积木块的 SVG 路径

### 2. Zelos 渲染器

Zelos 是 Blockly 的现代渲染器，提供更圆润的积木块外观。

**特点**：
- 圆润的积木块形状
- 支持帽子形状（ADD_START_HATS）
- 支持动态连接形状

### 3. 自定义渲染器配置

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

// 注册自定义渲染器
Blockly.blockRendering.register('custom_renderer', Renderer);
```

**注意事项**：
- ADD_START_HATS 只对顶部没有 previousConnection 且没有 outputConnection 的积木生效
- 必须在 inject 之前注册自定义渲染器

## Flyout 宽度限制原理

### 1. Flyout 概述

Flyout 是工具箱的一部分，显示可用的积木块。Flyout 的宽度会根据积木块的内容变化。

### 2. Flyout 宽度计算

Flyout 的宽度由 `reflowInternal_` 方法计算，该方法会遍历所有积木块，计算最大宽度。

### 3. Flyout 宽度限制

通过修改 `reflowInternal_` 方法，可以限制 Flyout 的最大宽度。

```javascript
Blockly.VerticalFlyout.prototype.reflowInternal_ = function() {
  // 原始逻辑...

  // 限制 Flyout 的最大宽度
  if (this.width_ > 240) {
    this.width_ = 240;
  }
};
```

**注意事项**：
- 必须在 Blockly inject 之前应用 patch
- 使用固定的缩放比例避免 getFlyoutScale 方法的问题

## 语法高亮原理

### 1. 语法高亮概述

语法高亮是将代码中的关键字、字符串、数字、注释等元素用不同的颜色显示，提高代码的可读性。

### 2. 语法高亮实现

使用正则表达式匹配代码中的不同元素，然后用 HTML 标签包裹，应用不同的 CSS 样式。

**关键步骤**：
1. 转义 HTML 特殊字符
2. 高亮注释（使用特殊标记包裹）
3. 高亮字符串、关键字、数字、函数调用
4. 替换注释标记为实际的 HTML 标签

### 3. 注释高亮问题

问题：字符串的正则表达式会匹配注释 HTML 中的引号，导致 HTML 结构被破坏。

解决方案：使用特殊标记包裹注释，避免后续替换影响。

```javascript
// 高亮注释 - 使用特殊标记包裹
result = result.replace(comments, (match) => {
  return `__COMMENT_START__${match}__COMMENT_END__`;
});

// 高亮字符串 - 检查是否在注释标记中
result = result.replace(strings, (match) => {
  if (match.includes('__COMMENT_START__') || match.includes('__COMMENT_END__')) {
    return match;
  }
  return `<span class="string">${match}</span>`;
});

// 最后替换注释标记为实际的 HTML 标签
result = result.replace(/__COMMENT_START__(.*?)__COMMENT_END__/g, (match, content) => {
  return `<span class="comment">${content}</span>`;
});
```

## 参考资源

- [Blockly 官方文档](https://developers.google.cn/blockly/guides/get-started/web)
- [Blockly Custom Blocks](https://developers.google.cn/blockly/guides/create-custom-blocks/overview/)
- [Blockly Code Generation](https://developers.google.cn/blockly/guides/create-custom-blocks/code-generation/overview/)
- [Continuous Toolbox Plugin](https://www.npmjs.com/package/@blockly/continuous-toolbox)
- [Zelos Renderer](https://developers.google.cn/blockly/guides/configure/web/themes)