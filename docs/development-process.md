# Blockly Demo 开发过程记录

## 项目概述

本项目是一个基于 React 和 Vite 的 Blockly Demo，使用 pnpm 作为包管理器，安装了最新版 Blockly 并配置了 Continuous Toolbox 插件。左侧为积木编辑器，右侧显示生成的 JavaScript 代码。

## 开发步骤

### 1. 项目初始化

- 使用 Vite + React 模板创建项目
- 使用 pnpm 作为包管理器
- 安装 Blockly 和 Continuous Toolbox 插件

### 2. Blockly 配置

- 配置 Continuous Toolbox 插件
- 配置 Zelos 渲染器
- 配置自定义渲染器（帽子形状）
- 配置 Flyout 宽度限制

### 3. 自定义积木定义

- 使用 JSON 格式定义自定义积木
- 定义事件积木（头积木）
- 定义代码生成器

### 4. 代码生成器

- 自定义 JavaScript 代码生成器
- 只生成事件积木和函数定义积木的代码
- 调用 finish 方法处理 definitions_ 对象

### 5. 代码预览组件

- 实现语法高亮
- 实现代码格式化
- 实现复制功能

### 6. 样式优化

- 删除顶部 header
- 改为浅色主题
- 优化布局
- 固定 Flyout 宽度

## 遇到的问题

### 1. Continuous Toolbox 插件兼容性问题

- 问题：最新版 Blockly 和 Continuous Toolbox 插件不兼容
- 解决方案：降级到 extforge 使用的版本（Blockly 9.3.3，Continuous Toolbox 3.0.17）

### 2. Flyout 宽度变化问题

- 问题：Flyout 宽度会因为积木块的内容变化而变化
- 解决方案：使用 patch 修改 Blockly 的 VerticalFlyout.prototype.reflowInternal_ 方法，限制 Flyout 的最大宽度

### 3. 自定义积木定义问题

- 问题：使用 JavaScript 方式定义积木时，Blockly.Blocks undefined
- 解决方案：使用官方推荐的 JSON 格式（Blockly.common.defineBlocksWithJsonArray）

### 4. 代码生成器问题

- 问题：生成的代码中注释被错误渲染
- 解决方案：修改语法高亮函数，使用特殊标记包裹注释，避免后续替换影响

### 5. 函数定义积木问题

- 问题：函数定义积木无法生成自定义函数
- 解决方案：修改 workspaceToCode 方法，调用 finish 方法处理 definitions_ 对象

## 最终成果

- 成功创建了一个基于 React 和 Vite 的 Blockly Demo
- 成功配置了 Continuous Toolbox 插件
- 成功定义了自定义事件积木
- 成功实现了代码生成和预览功能
- 成功优化了界面样式