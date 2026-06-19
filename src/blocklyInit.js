// 先导入 blocks，确保 Blockly.Blocks 可用
import 'blockly/blocks';
import * as Blockly from 'blockly/core';
import javascriptGenerator from './javascriptGenerator';
import * as ContinuousToolboxPlugin from '@blockly/continuous-toolbox';
import * as En from 'blockly/msg/en';
import patchFlyoutWidth from './patches/flyoutWidth';
import patchRenderer from './patches/renderer';
import patchFlyoutButton from './patches/flyoutButton';
import patchToolboxCategory from './patches/toolboxCategory';

// 导入自定义积木定义 - 必须在导入 Blockly 之后
import './blocks';

// 设置英文语言包
Blockly.setLocale(En);

// Patch Flyout 宽度限制 - 必须在 inject 之前应用
patchFlyoutWidth(Blockly);

// 注册自定义渲染器 - 必须在 inject 之前应用
patchRenderer(Blockly);

// Patch Flyout Button 样式 - 必须在 inject 之前应用
patchFlyoutButton(Blockly);

// Patch Toolbox Category 样式 - 必须在 inject 之前应用
patchToolboxCategory(Blockly);

// 导出 Blockly 和相关工具供其他模块使用
export { Blockly, javascriptGenerator, ContinuousToolboxPlugin };