# Blockly Demo for A3DE <small>with continuous toolbox plugin</small>

这是一个基于 React 和 Vite 的 Blockly Demo 项目，使用了 Continuous Toolbox 插件，左侧显示积木编辑器，右侧显示生成的 JavaScript 代码。

## 功能特点

- ✅ 使用 React 19 和 Vite 构建
- ✅ 安装了 Blockly (v9.3.3) 和 Continuous Toolbox 插件 (v3.0.17)
- ✅ 配置了 Continuous Toolbox 插件，实现连续滚动的工具箱
- ✅ 左侧积木编辑器，右侧代码预览
- ✅ 实时代码生成和语法高亮
- ✅ 自定义事件积木（头积木），顶部为弧形形状
- ✅ 自定义 Zelos 渲染器，支持帽子形状
- ✅ Flyout 宽度限制，避免宽度变化
- ✅ 自定义 JavaScript 代码生成器，只生成事件积木和函数定义积木的代码
- ✅ GitHub Actions 工作流，自动构建和部署到 GitHub Pages
- ✅ 完整的开发文档和难题解决方案

## 技术栈

- **React**: v19.2.7
- **Vite**: v8.0.16
- **Blockly**: v9.3.3
- **@blockly/continuous-toolbox**: v3.0.17
- **pnpm**: 包管理器

## 安装和运行

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

项目将在 `http://localhost:5173/` 运行。

### 构建生产版本

```bash
pnpm build
```

### 预览生产版本

```bash
pnpm preview
```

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
│   ├── development-principles.md     # 开发原理记录
│   ├── troubleshooting-guide.md      # 难题与解决方案记录
│   └── github-actions-guide.md       # GitHub Actions 工作流使用指南
├── .github/
│   └── workflows/
│       └── build-and-deploy.yml      # GitHub Actions 工作流
├── public/                           # 静态资源
├── package.json                      # 项目配置
├── vite.config.js                    # Vite 配置
└── README.md                         # 项目说明
```

## 使用说明

1. 在左侧的积木编辑器中拖拽积木块
2. 右侧会实时显示生成的 JavaScript 代码
3. 可以使用工具箱中的各种积木分类
4. 支持缩放、拖拽、删除等操作
5. 可以创建自定义函数，函数定义代码会自动生成

## 核心功能详解

### 1. Continuous Toolbox 插件

Continuous Toolbox 插件提供了一个连续滚动的工具箱，所有分类的积木块都在一个 flyout 中显示，用户可以通过滚动或点击分类名称来查找积木块。

**配置方式**：
```javascript
import * as ContinuousToolboxPlugin from '@blockly/continuous-toolbox';

// 在 inject 时配置
Blockly.inject('blocklyDiv', {
  toolbox: toolbox,
  plugins: {
    flyoutsVerticalToolbox: ContinuousToolboxPlugin.ContinuousFlyout,
    metricsManager: ContinuousToolboxPlugin.ContinuousMetrics,
    toolbox: ContinuousToolboxPlugin.ContinuousToolbox,
  },
});
```

### 2. 自定义事件积木

自定义事件积木是头积木（Hat Blocks），顶部为弧形形状，表示一个事件或程序的起点。

**积木类型**：
- `event_start` - 当开始时
- `event_key_pressed` - 当按键被按下时
- `event_clicked` - 当角色被点击时

**定义方式**：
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
```

### 3. 自定义渲染器

自定义渲染器继承自 Zelos 渲染器，设置了 `ADD_START_HATS = true`，让顶部没有接口的积木渲染为弧形（帽子形状）。

**配置方式**：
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

### 4. Flyout 宽度限制

通过修改 `VerticalFlyout.prototype.reflowInternal_` 方法，限制 Flyout 的最大宽度为 240px，避免 Flyout 宽度变化。

**配置方式**：
```javascript
Blockly.VerticalFlyout.prototype.reflowInternal_ = function() {
  // 原始逻辑...

  // 限制 Flyout 的最大宽度为 240px
  if (this.width_ > 240) {
    this.width_ = 240;
  }
};
```

### 5. 自定义代码生成器

自定义 JavaScript 代码生成器，只生成事件积木和函数定义积木的代码。

**配置方式**：
```javascript
javascriptGenerator.workspaceToCode = function(workspace) {
  javascriptGenerator.init(workspace);

  const allBlocks = workspace.getTopBlocks(true);
  const eventBlocks = allBlocks.filter(v => !v.previousConnection && !v.outputConnection);
  const functionBlocks = allBlocks.filter(v =>
    v.type === 'procedures_defnoreturn' || v.type === 'procedures_defreturn'
  );

  // 生成函数定义代码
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

### 6. GitHub Actions 工作流

GitHub Actions 工作流会在每次推送到 `main` 或 `master` 分支时，自动构建静态页面并部署到 GitHub Pages。

**工作流文件**：`.github/workflows/build-and-deploy.yml`

**触发条件**：
- 推送到 `main` 或 `master` 分支
- 手动触发

**部署 URL**：`https://你的用户名.github.io/你的项目名称/`

## 文档资源

- [开发过程记录](docs/development-process.md) - 记录整个开发过程
- [开发细节记录](docs/development-details.md) - 记录具体的开发细节
- [开发原理记录](docs/development-principles.md) - 记录开发原理和技术细节
- [难题与解决方案记录](docs/troubleshooting-guide.md) - 记录遇到的难题和解决方案
- [GitHub Actions 工作流使用指南](docs/github-actions-guide.md) - GitHub Actions 工作流使用指南

## 注意事项

- Continuous Toolbox 插件需要特定的 Blockly 版本支持，当前使用的是 Blockly v9.3.3 和 Continuous Toolbox v3.0.17
- 工具箱分类使用 `colour` 属性而不是 `categorystyle`
- 头积木必须有 `input_statement` 输入（C 形槽），不能有 `previousStatement` 和 `nextStatement` 属性
- 函数定义积木的代码会存储在 `definitions_` 对象中，必须调用 `finish` 方法处理

## 参考资源

- [Blockly 官方文档](https://developers.google.cn/blockly/guides/get-started/web)
- [Blockly Custom Blocks](https://developers.google.cn/blockly/guides/create-custom-blocks/overview/)
- [Blockly Code Generation](https://developers.google.cn/blockly/guides/create-custom-blocks/code-generation/overview/)
- [Continuous Toolbox Plugin](https://www.npmjs.com/package/@blockly/continuous-toolbox)
- [Zelos Renderer](https://developers.google.cn/blockly/guides/configure/web/themes)
- [ExtForge 项目](https://github.com/jwklong/extforge) - 参考实现

## 许可证

GPL v3