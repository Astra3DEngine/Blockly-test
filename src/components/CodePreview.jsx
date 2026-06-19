import { useMemo } from 'react';
import './CodePreview.css';

// 简单的 JavaScript 语法高亮函数，不依赖外部库
const highlightCode = (code) => {
  if (!code) return '';

  // 关键字
  const keywords = /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|true|false|null|undefined)\b/g;

  // 数字
  const numbers = /\b(\d+\.?\d*)\b/g;

  // 字符串（不匹配已经高亮的 HTML 标签中的引号）
  const strings = /(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g;

  // 注释
  const comments = /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm;

  // 函数调用
  const functions = /\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=\()/g;

  let result = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 高亮注释 - 使用特殊标记来避免后续替换影响
  result = result.replace(comments, (match) => {
    // 使用特殊标记来包裹注释，避免后续替换影响
    return `__COMMENT_START__${match}__COMMENT_END__`;
  });

  // 高亮字符串 - 不匹配特殊标记中的内容
  result = result.replace(strings, (match) => {
    // 检查是否在注释标记中
    if (match.includes('__COMMENT_START__') || match.includes('__COMMENT_END__')) {
      return match;
    }
    return `<span class="string">${match}</span>`;
  });

  // 高亮关键字 - 不匹配特殊标记中的内容
  result = result.replace(keywords, (match) => {
    // 检查是否在注释标记中
    if (match.includes('__COMMENT_START__') || match.includes('__COMMENT_END__')) {
      return match;
    }
    return `<span class="keyword">${match}</span>`;
  });

  // 高亮数字 - 不匹配特殊标记中的内容
  result = result.replace(numbers, (match) => {
    // 检查是否在注释标记中
    if (match.includes('__COMMENT_START__') || match.includes('__COMMENT_END__')) {
      return match;
    }
    return `<span class="number">${match}</span>`;
  });

  // 高亮函数调用 - 不匹配特殊标记中的内容
  result = result.replace(functions, (match) => {
    // 检查是否在注释标记中
    if (match.includes('__COMMENT_START__') || match.includes('__COMMENT_END__')) {
      return match;
    }
    return `<span class="function">${match}</span>`;
  });

  // 最后替换注释标记为实际的 HTML 标签
  result = result.replace(/__COMMENT_START__(.*?)__COMMENT_END__/g, (match, content) => {
    return `<span class="comment">${content}</span>`;
  });

  return result;
};

// 简单的代码格式化函数
const formatCode = (code) => {
  if (!code) return '';

  let indentLevel = 0;
  const lines = code.split('\n');
  const formattedLines = lines.map((line) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return '';

    // 减少缩进的情况
    if (trimmedLine.startsWith('}') || trimmedLine.startsWith(']') || trimmedLine.startsWith(')')) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    const formattedLine = '  '.repeat(indentLevel) + trimmedLine;

    // 增加缩进的情况
    if (trimmedLine.endsWith('{') || trimmedLine.endsWith('[') || trimmedLine.endsWith('(')) {
      indentLevel++;
    }

    return formattedLine;
  });

  return formattedLines.join('\n');
};

const CodePreview = ({ code }) => {
  const formattedCode = useMemo(() => {
    const formatted = formatCode(code);
    return highlightCode(formatted);
  }, [code]);

  return (
    <div className="code-preview">
      <div className="code-header">
        <span className="code-title">生成的 JavaScript 代码</span>
        <button
          className="copy-button"
          onClick={() => navigator.clipboard.writeText(code)}
          title="复制代码"
        >
          复制
        </button>
      </div>
      <pre className="code-content">
        <code dangerouslySetInnerHTML={{ __html: formattedCode }} />
      </pre>
    </div>
  );
};

export default CodePreview;