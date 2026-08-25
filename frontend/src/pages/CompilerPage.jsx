import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { apiFetch } from '../services/api';
import {
  Code2,
  Play,
  Terminal,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Trash2,
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';

const STARTER_TEMPLATES = {
  Java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello CourseArena");\n    }\n}`,
  Python: `def main():\n    print("Hello CourseArena")\n\nif __name__ == "__main__":\n    main()`
};

export const CompilerPage = () => {
  const [searchParams] = useSearchParams();
  const initialLang = searchParams.get('lang') || 'Java';

  const [selectedLanguage, setSelectedLanguage] = useState(initialLang);
  const [userCode, setUserCode] = useState(STARTER_TEMPLATES[initialLang] || STARTER_TEMPLATES.Java);
  const [customInput, setCustomInput] = useState('');
  const [fontSize, setFontSize] = useState(14);
  const [activeTab, setActiveTab] = useState('output'); // 'output' | 'error' | 'input'
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);

  const editorRef = useRef(null);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    // Add Ctrl+Enter shortcut for Run Code
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleRunCode();
    });

    // Prevent Ctrl+S browser save dialog
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      // Prevent browser default save
    });
  };

  const handleLanguageChange = (newLang) => {
    if (userCode !== STARTER_TEMPLATES[selectedLanguage] && userCode.trim() !== '') {
      if (!window.confirm(`Switch language to ${newLang}? Your current editor changes will be replaced with the ${newLang} starter template.`)) {
        return;
      }
    }
    setSelectedLanguage(newLang);
    setUserCode(STARTER_TEMPLATES[newLang] || '');
    setExecutionResult(null);
  };

  const handleResetCode = () => {
    if (window.confirm('Reset code to initial template?')) {
      setUserCode(STARTER_TEMPLATES[selectedLanguage] || '');
      setExecutionResult(null);
    }
  };

  const handleClearOutput = () => {
    setExecutionResult(null);
  };

  const handleRunCode = async () => {
    try {
      setExecuting(true);
      setExecutionResult(null);
      const res = await apiFetch('/compiler/execute', {
        method: 'POST',
        body: JSON.stringify({
          language: selectedLanguage,
          code: userCode,
          input: customInput
        })
      });
      setExecutionResult(res);

      if (res.stderr && !res.stdout) {
        setActiveTab('error');
      } else {
        setActiveTab('output');
      }
    } catch (err) {
      console.error('Compiler execution error:', err);
      setExecutionResult({
        status: 'ERROR',
        stdout: '',
        stderr: err.message || 'Execution request failed',
        executionTimeMs: 0,
        exitCode: -1
      });
      setActiveTab('error');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* IDE Header Navigation */}
      <section className="ca-card" style={{ padding: '1.5rem 2rem', backgroundColor: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="badge badge-orange" style={{ marginBottom: '0.25rem' }}>
              <Sparkles size={14} /> CourseArena Professional IDE
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              CourseArena <span style={{ color: 'var(--accent-orange)' }}>Online Compiler</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontWeight: 600, fontSize: '0.95rem' }}>
              "Learn Today. Build Tomorrow."
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Language Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Language:</span>
              <select
                className="form-input"
                style={{ width: 'auto', padding: '0.4rem 0.85rem', fontSize: '0.9rem', fontWeight: 700 }}
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                <option value="Java">Java</option>
                <option value="Python">Python</option>
                <option value="C" disabled>C (Coming Soon)</option>
                <option value="C++" disabled>C++ (Coming Soon)</option>
                <option value="C#" disabled>C# (Coming Soon)</option>
                <option value="JavaScript" disabled>JavaScript (Coming Soon)</option>
                <option value="Go" disabled>Go (Coming Soon)</option>
                <option value="Rust" disabled>Rust (Coming Soon)</option>
              </select>
            </div>

            {/* Font Size Control */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Font:</span>
              <select
                className="form-input"
                style={{ width: 'auto', padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              >
                <option value={12}>12px</option>
                <option value={14}>14px</option>
                <option value={16}>16px</option>
                <option value={18}>18px</option>
              </select>
            </div>

            <button onClick={handleResetCode} className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}>
              <RotateCcw size={14} /> Reset
            </button>

            <button onClick={handleRunCode} disabled={executing} className="btn btn-primary" style={{ padding: '0.65rem 1.75rem', fontSize: '0.95rem' }}>
              <Play size={16} /> {executing ? 'Executing...' : 'Run Code (Ctrl+Enter)'}
            </button>
          </div>
        </div>
      </section>

      {/* Main Professional IDE Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem' }} className="compiler-ide-grid">
        {/* Left Column: Monaco Code Editor & Stdin Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Monaco Code Editor Card */}
          <div className="ca-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: 'var(--bg-card)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code2 size={16} color="var(--accent-orange)" /> Code Editor
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                {selectedLanguage === 'Java' ? 'Main.java' : 'program.py'}
              </span>
            </div>

            <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <Editor
                height="460px"
                language={selectedLanguage.toLowerCase()}
                theme="vs-dark"
                value={userCode}
                onChange={(val) => setUserCode(val || '')}
                onMount={handleEditorDidMount}
                options={{
                  fontSize: fontSize,
                  fontFamily: "Consolas, Monaco, 'Courier New', monospace",
                  lineNumbers: 'on',
                  automaticLayout: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  tabSize: 4,
                  cursorBlinking: 'smooth',
                  renderLineHighlight: 'all',
                  bracketPairColorization: { enabled: true },
                  autoClosingBrackets: 'always'
                }}
              />
            </div>
          </div>

          {/* Multiline Custom Input Panel (Stdin) */}
          <div className="ca-card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-card)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={14} color="var(--accent-orange)" /> Custom Stdin Input (Multiline)
            </label>
            <textarea
              rows={4}
              className="form-input"
              style={{
                fontFamily: "Consolas, Monaco, 'Courier New', monospace",
                fontSize: '0.9rem',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                padding: '0.75rem',
                lineHeight: 1.5
              }}
              placeholder="Enter custom standard input data (e.g. 5\n10 20 30 40 50)..."
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
            />
          </div>
        </div>

        {/* Right Column: Tabbed Console Output Panel */}
        <div className="ca-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-card)' }}>
          {/* Console Header & Tabs */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[
                { id: 'output', label: 'OUTPUT' },
                { id: 'error', label: 'ERROR' },
                { id: 'input', label: 'INPUT' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '0.35rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: activeTab === tab.id ? 'var(--accent-orange)' : 'var(--bg-secondary)',
                    color: activeTab === tab.id ? '#FFFFFF' : 'var(--text-secondary)',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button onClick={handleClearOutput} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
              <Trash2 size={14} /> Clear
            </button>
          </div>

          {/* Console Output Body */}
          {!executionResult ? (
            <div style={{
              flex: 1,
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              gap: '0.75rem'
            }}>
              <Terminal size={40} style={{ opacity: 0.35 }} />
              <span style={{ fontSize: '0.95rem' }}>Press "Run Code" or Ctrl+Enter to execute.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
              {/* Execution Status Badge Banner */}
              <div style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: executionResult.status === 'DOCKER_REQUIRED'
                  ? 'rgba(239, 68, 68, 0.12)'
                  : executionResult.status === 'SUCCESS'
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'rgba(249, 115, 22, 0.12)',
                border: executionResult.status === 'DOCKER_REQUIRED'
                  ? '1px solid #EF4444'
                  : executionResult.status === 'SUCCESS'
                    ? '1px solid #10B981'
                    : '1px solid var(--accent-orange)',
                color: executionResult.status === 'DOCKER_REQUIRED'
                  ? 'var(--danger)'
                  : executionResult.status === 'SUCCESS'
                    ? 'var(--success)'
                    : 'var(--accent-orange)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: 700
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {executionResult.status === 'DOCKER_REQUIRED' ? (
                    <AlertTriangle size={18} />
                  ) : executionResult.status === 'SUCCESS' ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}
                  <span>STATUS: {executionResult.status}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <Clock size={14} />
                  <span>{executionResult.executionTimeMs} ms</span>
                </div>
              </div>

              {/* Tabbed Content View */}
              {activeTab === 'output' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>Standard Output (stdout):</span>
                  <pre style={{
                    padding: '1rem',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    fontFamily: "Consolas, Monaco, 'Courier New', monospace",
                    flex: 1,
                    minHeight: '200px',
                    overflowX: 'auto',
                    lineHeight: 1.5
                  }}>
                    {executionResult.stdout || (executionResult.status === 'SUCCESS' ? '(Program produced no console output)' : '')}
                  </pre>
                </div>
              )}

              {activeTab === 'error' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--danger)' }}>Error Log / Traceback (stderr):</span>
                  <pre style={{
                    padding: '1rem',
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--danger)',
                    fontSize: '0.85rem',
                    fontFamily: "Consolas, Monaco, 'Courier New', monospace",
                    flex: 1,
                    minHeight: '200px',
                    overflowX: 'auto',
                    lineHeight: 1.5
                  }}>
                    {executionResult.stderr || 'No errors reported.'}
                  </pre>
                </div>
              )}

              {activeTab === 'input' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>Stdin Supplied to Program:</span>
                  <pre style={{
                    padding: '1rem',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    fontFamily: "Consolas, Monaco, 'Courier New', monospace",
                    flex: 1,
                    minHeight: '200px',
                    overflowX: 'auto'
                  }}>
                    {customInput || '(No stdin input provided)'}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .compiler-ide-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default CompilerPage;
