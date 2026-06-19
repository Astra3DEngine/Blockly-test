// 自定义积木定义 - 使用官方推荐的 JSON 格式
import * as Blockly from 'blockly/core';
import gen from 'blockly/javascript';
const javascriptGenerator = gen.javascriptGenerator;

// 使用官方推荐的 defineBlocksWithJsonArray 方法定义头积木
// 头积木：顶部是弧形（帽子形状），有一个 C 形槽（input_statement），没有 previousStatement 和 nextStatement
Blockly.common.defineBlocksWithJsonArray([
  {
    type: 'event_start',
    message0: '当开始时 %1 %2',
    args0: [
      {
        type: 'input_dummy',
      },
      {
        type: 'input_statement',
        name: 'BLOCKS',
      },
    ],
    inputsInline: true,
    colour: '#FFAB19',
    tooltip: '当程序开始时执行',
    helpUrl: '',
  },
  {
    type: 'event_key_pressed',
    message0: '当按键 %1 被按下 %2 %3',
    args0: [
      {
        type: 'field_dropdown',
        name: 'KEY',
        options: [
          ['空格', 'space'],
          ['上', 'up'],
          ['下', 'down'],
          ['左', 'left'],
          ['右', 'right'],
          ['A', 'a'],
          ['B', 'b'],
          ['C', 'c'],
        ],
      },
      {
        type: 'input_dummy',
      },
      {
        type: 'input_statement',
        name: 'BLOCKS',
      },
    ],
    inputsInline: true,
    colour: '#FFAB19',
    tooltip: '当指定按键被按下时执行',
    helpUrl: '',
  },
  {
    type: 'event_clicked',
    message0: '当角色被点击时 %1 %2',
    args0: [
      {
        type: 'input_dummy',
      },
      {
        type: 'input_statement',
        name: 'BLOCKS',
      },
    ],
    inputsInline: true,
    colour: '#FFAB19',
    tooltip: '当角色被点击时执行',
    helpUrl: '',
  },
]);

// 为积木添加代码生成器 - 生成合理的代码
javascriptGenerator['event_start'] = function(block) {
  const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
  const code = `// 当开始时\n(async () => {\n${BLOCKS}})();\n`;
  return code;
};

javascriptGenerator['event_key_pressed'] = function(block) {
  const key = block.getFieldValue('KEY');
  const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
  const code = `// 当按键 ${key} 被按下时\ndocument.addEventListener('keydown', async (event) => {\n  if (event.key === '${key}') {\n${BLOCKS}  }\n});\n`;
  return code;
};

javascriptGenerator['event_clicked'] = function(block) {
  const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
  const code = `// 当角色被点击时\ndocument.addEventListener('click', async (event) => {\n${BLOCKS}});\n`;
  return code;
};

export default javascriptGenerator;