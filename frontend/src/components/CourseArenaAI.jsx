import React, { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Minus,
  Bot,
  User,
  AlertCircle,
  HelpCircle,
  Code,
  Terminal,
  FileText,
  Lightbulb,
  CheckCircle2
} from 'lucide-react';

export const CourseArenaAI = ({ initialContext = {} }) => {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeContext, setActiveContext] = useState(initialContext);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    const handleOpenChat = (event) => {
      const { prompt, context } = event.detail || {};
      setIsOpen(true);
      setIsMinimized(false);

      if (context) {
        setActiveContext(prev => ({ ...prev, ...context }));
      }

      if (prompt) {
        handleSendMessage(prompt, context);
      }
    };

    window.addEventListener('open-ai-chat', handleOpenChat);
    return () => window.removeEventListener('open-ai-chat', handleOpenChat);
  }, [token]);

  const handleSendMessage = async (customMsg = null, customCtx = null) => {
    const msgToSend = customMsg || input;
    if (!msgToSend || !msgToSend.trim() || loading) return;

    if (!token) {
      setErrorMsg('Please sign in to chat with CourseArena AI.');
      return;
    }

    const userMessage = { id: Date.now(), sender: 'user', text: msgToSend };
    setMessages(prev => [...prev, userMessage]);
    if (!customMsg) setInput('');
    setLoading(true);
    setErrorMsg('');

    try {
      const mergedContext = { ...activeContext, ...(customCtx || {}) };
      const response = await apiFetch('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: msgToSend,
          context: mergedContext
        })
      });

      const aiReply = {
        id: Date.now() + 1,
        sender: 'ai',
        text: response.reply || 'No response received.',
        configured: response.configured !== false,
        mode: response.mode || 'GENERAL'
      };

      setMessages(prev => [...prev, aiReply]);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to connect to CourseArena AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    setErrorMsg('');
  };

  const getStarterPrompts = () => {
    if (activeContext.lessonTitle) {
      return [
        `Explain "${activeContext.lessonTitle}" simply`,
        `Give me a code example for ${activeContext.lessonTitle}`,
        `What are common mistakes in ${activeContext.lessonTitle}?`
      ];
    }
    if (activeContext.mode === 'COMPILER') {
      return [
        "Why is my code failing?",
        "How can I optimize this code?",
        "Explain the runtime error"
      ];
    }
    if (activeContext.mode === 'SQL') {
      return [
        "Explain this SQL JOIN query",
        "How do I filter grouped data with HAVING?",
        "Why is my query returning 0 rows?"
      ];
    }
    return [
      "Explain this lesson",
      "Give me a coding hint",
      "How should I prepare for the assessment?",
      "Summarize key concepts"
    ];
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            backgroundColor: 'var(--accent-blue)',
            color: '#FFFFFF',
            padding: '0.85rem 1.4rem',
            borderRadius: '9999px',
            border: 'none',
            boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.4)',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '0.95rem',
            transition: 'all 0.2s ease'
          }}
          className="btn-blue"
        >
          <Sparkles size={20} color="var(--accent-orange)" />
          <span>Ask CourseArena AI</span>
        </button>
      )}

      {/* Chat Panel Drawer */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            width: isMinimized ? '320px' : '420px',
            maxWidth: 'calc(100vw - 2rem)',
            height: isMinimized ? '60px' : '620px',
            maxHeight: 'calc(100vh - 3rem)',
            zIndex: 10000,
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '0.85rem 1.25rem',
              backgroundColor: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF'
                }}
              >
                <Bot size={18} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  CourseArena AI
                </h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', fontWeight: 600 }}>
                  {activeContext.lessonTitle ? `Context: ${activeContext.lessonTitle}` : 'Personal Learning Assistant'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <button
                onClick={handleClearHistory}
                title="Clear Conversation"
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? "Expand" : "Minimize"}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
              >
                <Minus size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close AI Panel"
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Body */}
              <div
                style={{
                  flex: 1,
                  padding: '1rem',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  backgroundColor: 'var(--bg-primary)'
                }}
              >
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-blue-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 1rem auto',
                      color: 'var(--accent-blue)'
                    }}>
                      <Sparkles size={24} color="var(--accent-orange)" />
                    </div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                      How can I help your learning today?
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                      Ask me to explain concepts, debug code, or give progressive practice hints.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {getStarterPrompts().map((prompt, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(prompt)}
                          style={{
                            textAlign: 'left',
                            padding: '0.6rem 0.85rem',
                            backgroundColor: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.85rem',
                            color: 'var(--accent-blue)',
                            cursor: 'pointer',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.15s ease'
                          }}
                          className="btn-starter-pill"
                        >
                          <Lightbulb size={14} color="var(--accent-orange)" />
                          <span>{prompt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '85%',
                        padding: '0.75rem 1rem',
                        borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                        backgroundColor: msg.sender === 'user' ? 'var(--accent-blue)' : 'var(--bg-secondary)',
                        color: msg.sender === 'user' ? '#FFFFFF' : 'var(--text-primary)',
                        fontSize: '0.9rem',
                        lineHeight: 1.5,
                        whiteSpace: 'pre-wrap',
                        border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)'
                      }}
                    >
                      {msg.text}
                    </div>
                    {msg.sender === 'ai' && !msg.configured && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--warning)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <AlertCircle size={12} /> Configuration notice
                      </span>
                    )}
                  </div>
                ))}

                {loading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-blue)', fontSize: '0.85rem', fontWeight: 600 }}>
                    <Sparkles size={16} className="animate-spin" color="var(--accent-orange)" />
                    <span>CourseArena AI is thinking...</span>
                  </div>
                )}

                {errorMsg && (
                  <div style={{ padding: '0.6rem 0.85rem', backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                    {errorMsg}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Footer */}
              <div
                style={{
                  padding: '0.75rem',
                  backgroundColor: 'var(--bg-secondary)',
                  borderTop: '1px solid var(--border-color)',
                  display: 'flex',
                  gap: '0.5rem'
                }}
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask CourseArena AI..."
                  rows={1}
                  style={{
                    flex: 1,
                    resize: 'none',
                    padding: '0.6rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!input.trim() || loading}
                  style={{
                    padding: '0.6rem 1rem',
                    backgroundColor: 'var(--accent-blue)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Send size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default CourseArenaAI;
