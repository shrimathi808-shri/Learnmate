import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bot,
  Send,
  Trash2,
  Sparkles,
  RefreshCw,
  User,
  BookOpen,
  ClipboardCheck,
  Loader2,
} from 'lucide-react';
import {
  clearTutorHistory,
  fetchTutorHistory,
  requestExplainDifferently,
  sendTutorChat,
} from '../services/apiClient';
import { useLearning } from '../context/LearningContext';
import { EngineStatusPill, ErrorState } from '../components/common/UIPrimitives';

const QUICK_TOPICS = [
  { topic: 'Data Structures & Recursion', question: 'Explain recursion and call stack frames step-by-step with a college coding example.' },
  { topic: 'Operating Systems', question: 'What is a deadlock in OS and what are the four Coffman conditions?' },
  { topic: 'DBMS Normalization', question: 'Explain 1NF, 2NF, and 3NF in databases with a simple student table example.' },
  { topic: 'Computer Networks', question: 'How does the TCP 3-way handshake work step by step?' },
  { topic: 'Calculus & Derivatives', question: 'Explain the intuition behind derivatives and the chain rule with an engineering example.' },
  { topic: 'Thermodynamics', question: 'Explain the First and Second Laws of Thermodynamics with practical engineering examples.' },
];

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function TutorChatPage() {
  const [searchParams] = useSearchParams();
  const { refreshProgress, llmStatus } = useLearning();

  const initialTopic = searchParams.get('topic') || 'Computer Science & Engineering';
  const [topic, setTopic] = useState(initialTopic);
  const [level, setLevel] = useState('Beginner');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isExplainingAlt, setIsExplainingAlt] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    const paramTopic = searchParams.get('topic');
    if (paramTopic) {
      setTopic(paramTopic);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setIsLoadingHistory(true);
    fetchTutorHistory('default')
      .then((res) => {
        if (active && Array.isArray(res?.messages)) {
          setMessages(res.messages);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load chat history.');
      })
      .finally(() => {
        if (active) setIsLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSend = async (customText) => {
    const questionText = (typeof customText === 'string' ? customText : input).trim();
    if (!questionText || isSending) return;

    setError('');
    setIsSending(true);
    if (typeof customText !== 'string') setInput('');

    // Optimistic user bubble
    const tempUserMsg = {
      message_id: `temp-${Date.now()}`,
      role: 'user',
      content: questionText,
      topic,
      learning_level: level,
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await sendTutorChat({
        message: questionText,
        topic: topic.trim() || 'College & Engineering Studies',
        level,
        sessionId: 'default',
      });
      if (Array.isArray(res?.messages)) {
        setMessages(res.messages);
      }
      await refreshProgress();
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.message_id !== tempUserMsg.message_id));
      if (typeof customText !== 'string') setInput(questionText);
      setError(err.message || 'Failed to get AI Tutor response.');
    } finally {
      setIsSending(false);
    }
  };

  const handleExplainDifferently = async (assistantIndex) => {
    if (isSending || isExplainingAlt) return;
    const assistantMsg = messages[assistantIndex];
    if (!assistantMsg) return;

    // Find preceding user question
    let prevQuestion = `Explain ${topic} differently`;
    for (let i = assistantIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        prevQuestion = messages[i].content;
        break;
      }
    }

    setError('');
    setIsExplainingAlt(true);
    try {
      const res = await requestExplainDifferently({
        topic: assistantMsg.topic || topic,
        question: prevQuestion,
        previousExplanation: assistantMsg.content,
        level,
        sessionId: 'default',
      });
      if (Array.isArray(res?.messages)) {
        setMessages(res.messages);
      }
      await refreshProgress();
    } catch (err) {
      setError(err.message || 'Unable to generate alternative explanation.');
    } finally {
      setIsExplainingAlt(false);
    }
  };

  const handleClearChat = async () => {
    setError('');
    try {
      await clearTutorHistory('default');
      setMessages([]);
    } catch (err) {
      setError(err.message || 'Unable to clear chat session.');
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#648CFF]/15 border border-[#648CFF]/30 text-[#648CFF]">
              <Bot className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FF]">
              AI Tutor Chat
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Ask college & engineering questions in plain English. Gemini remembers your session context for follow-ups.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <EngineStatusPill />
          <Link to="/beginner" className="btn-secondary text-xs py-2">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Structured Lesson Mode</span>
          </Link>
        </div>
      </div>

      {/* Topic + Level Controls */}
      <section className="midnight-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <label
              htmlFor="tutor-topic-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5"
            >
              Active Subject / Topic
            </label>
            <input
              id="tutor-topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Operating Systems, Calculus, Binary Trees..."
              className="midnight-input py-2.5"
            />
          </div>

          <div className="md:col-span-4">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Explanation Depth
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#080D1A]/75 p-1 border border-white/10">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                    level === lvl
                      ? 'bg-[#648CFF] text-white shadow'
                      : 'text-[#94A3B8] hover:text-[#F1F5FF]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={handleClearChat}
              disabled={messages.length === 0 || isSending}
              className="btn-secondary w-full justify-center py-2.5 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>
        </div>

        {/* Quick Topic Starters */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-medium text-[#94A3B8]">Try asking:</span>
          {QUICK_TOPICS.map((item) => (
            <button
              key={item.topic}
              type="button"
              onClick={() => {
                setTopic(item.topic);
                handleSend(item.question);
              }}
              disabled={isSending}
              className="rounded-lg border border-white/10 bg-[#080D1A]/60 px-2.5 py-1 text-xs text-[#94A3B8] hover:border-[#648CFF]/50 hover:text-[#F1F5FF] transition-colors disabled:opacity-50"
            >
              {item.topic}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <ErrorState
          message={
            !llmStatus?.configured && error.includes('GEMINI_API_KEY')
              ? `${error} Add your key to the local .env file and refresh.`
              : error
          }
        />
      )}

      {/* Conversation Container */}
      <section className="midnight-card flex flex-col overflow-hidden border border-white/10">
        <div className="flex-1 min-h-[380px] max-h-[540px] overflow-y-auto p-5 sm:p-6 space-y-5">
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-16 text-sm text-[#94A3B8] gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#648CFF]" />
              <span>Loading conversation history from SQLite...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#648CFF]/15 border border-[#648CFF]/30 text-[#648CFF]">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#F1F5FF]">
                Start a Tutoring Session
              </h3>
              <p className="max-w-lg text-sm text-[#94A3B8] leading-relaxed">
                Ask any doubt about algorithms, math, electronics, physics, or programming. I will break it down step-by-step with beginner-friendly analogies and college examples, and remember your follow-up questions.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.message_id || idx}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#648CFF] to-[#9B87FF] text-white mt-1">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#648CFF]/20 border border-[#648CFF]/35 text-[#F1F5FF]'
                        : 'bg-[#080D1A]/75 border border-white/10 text-[#F1F5FF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1.5 text-[11px] text-[#94A3B8]">
                      <span className="font-semibold">
                        {isUser ? 'You' : 'LearnMate AI Tutor'}
                        {msg.topic ? ` • ${msg.topic}` : ''}
                      </span>
                      {msg.learning_level && <span>{msg.learning_level}</span>}
                    </div>

                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {!isUser && (
                      <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExplainDifferently(idx)}
                          disabled={isExplainingAlt || isSending}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#9B87FF]/35 bg-[#9B87FF]/10 px-2.5 py-1 text-xs font-medium text-[#9B87FF] hover:bg-[#9B87FF]/20 transition-colors disabled:opacity-50"
                        >
                          <RefreshCw className={`h-3 w-3 ${isExplainingAlt ? 'animate-spin' : ''}`} />
                          <span>Explain Differently</span>
                        </button>
                        <Link
                          to={`/quiz?topic=${encodeURIComponent(msg.topic || topic)}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#648CFF]/30 bg-[#648CFF]/10 px-2.5 py-1 text-xs font-medium text-[#648CFF] hover:bg-[#648CFF]/20 transition-colors"
                        >
                          <ClipboardCheck className="h-3 w-3" />
                          <span>Quiz Me on This</span>
                        </Link>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#151F33] border border-white/15 text-[#94A3B8] mt-1">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {(isSending || isExplainingAlt) && (
            <div className="flex items-center gap-3 text-sm text-[#94A3B8]">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#648CFF]/20 text-[#648CFF]">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <span>
                {isExplainingAlt
                  ? 'Gemini is crafting a fresh analogy...'
                  : 'Gemini is preparing a step-by-step explanation...'}
              </span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleFormSubmit}
          className="border-t border-white/[0.08] bg-[#10182A]/70 p-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or follow-up (e.g., 'Can you walk through an example with numbers?')..."
            className="midnight-input flex-1"
            disabled={isSending}
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="btn-primary shrink-0"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Ask Tutor</span>
          </button>
        </form>
      </section>
    </div>
  );
}
