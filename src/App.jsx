import { useState, useRef } from 'react';
import BlocklyComponent from './components/BlocklyComponent';
import CodePreview from './components/CodePreview';
import toolbox from './toolbox';
import './App.css';

function App() {
  const [code, setCode] = useState('');
  const workspaceRef = useRef(null);

  return (
    <div className="app-container">
      <main className="main-content">
        <div className="blockly-section">
          <BlocklyComponent
            ref={workspaceRef}
            toolbox={toolbox}
            onCodeChange={setCode}
          />
        </div>
        <div className="code-section">
          <CodePreview code={code} />
        </div>
      </main>
    </div>
  );
}

export default App;