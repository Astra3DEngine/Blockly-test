import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Blockly, javascriptGenerator, ContinuousToolboxPlugin } from '../blocklyInit';

const BlocklyComponent = forwardRef(({ onCodeChange, toolbox }, ref) => {
  const blocklyDivRef = useRef(null);
  const workspaceRef = useRef(null);

  // 暴露 workspace 给父组件
  useImperativeHandle(ref, () => ({
    getWorkspace: () => workspaceRef.current,
  }));

  useEffect(() => {
    if (!blocklyDivRef.current) return;

    // 初始化 Blockly workspace，配置 Continuous Toolbox 插件和自定义渲染器
    workspaceRef.current = Blockly.inject(blocklyDivRef.current, {
      toolbox: toolbox,
      scrollbars: true,
      zoom: {
        controls: true,
        wheel: true,
        startScale: 0.9,
        maxScale: 3,
        minScale: 0.3,
        scaleSpeed: 1.2,
      },
      trashcan: true,
      move: {
        scrollbars: true,
        drag: true,
        wheel: true,
      },
      renderer: 'custom_renderer',
      plugins: {
        toolbox: ContinuousToolboxPlugin.ContinuousToolbox,
        flyoutsVerticalToolbox: ContinuousToolboxPlugin.ContinuousFlyout,
        metricsManager: ContinuousToolboxPlugin.ContinuousMetrics,
      },
    });

    // 监听 workspace 变化，生成代码
    workspaceRef.current.addChangeListener((event) => {
      if (event.type !== Blockly.Events.UI) {
        const code = javascriptGenerator.workspaceToCode(workspaceRef.current);
        onCodeChange?.(code);
      }
    });

    // 初始化时生成一次代码
    const initialCode = javascriptGenerator.workspaceToCode(workspaceRef.current);
    onCodeChange?.(initialCode);

    // 窗口大小变化时重新调整 Blockly 大小
    const handleResize = () => {
      Blockly.svgResize(workspaceRef.current);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
      }
    };
  }, [toolbox, onCodeChange]);

  return (
    <div
      ref={blocklyDivRef}
      style={{
        width: '100%',
        height: '100%',
      }}
    />
  );
});

BlocklyComponent.displayName = 'BlocklyComponent';

export default BlocklyComponent;