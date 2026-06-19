// 自定义 JavaScript 代码生成器 - 只生成事件积木和函数定义积木中的代码
import gen from 'blockly/javascript';

const javascriptGenerator = gen.javascriptGenerator;

// 自定义 workspaceToCode 方法，只生成顶部没有接口的积木（事件积木）和函数定义积木的代码
javascriptGenerator.workspaceToCode = function(workspace) {
  // 初始化生成器
  javascriptGenerator.init(workspace);

  // 获取所有顶层积木
  const allBlocks = workspace.getTopBlocks(true);

  // 过滤出事件积木（没有 previousConnection 和 outputConnection）
  const eventBlocks = allBlocks.filter(v => !v.previousConnection && !v.outputConnection);

  // 过滤出函数定义积木（procedures_defnoreturn 和 procedures_defreturn）
  const functionBlocks = allBlocks.filter(v =>
    v.type === 'procedures_defnoreturn' || v.type === 'procedures_defreturn'
  );

  // 生成函数定义代码（放在前面）
  for (let block of functionBlocks) {
    javascriptGenerator.blockToCode(block);
  }

  // 生成事件积木代码
  let code = '';
  for (let block of eventBlocks) {
    code += javascriptGenerator.blockToCode(block);
  }

  // 调用 finish 方法，处理 definitions_ 对象中的函数定义代码
  code = javascriptGenerator.finish(code);

  return code;
};

export default javascriptGenerator;