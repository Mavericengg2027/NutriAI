import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusCircle, MessageSquare, Trash2, Send, ChevronRight,
  Stethoscope, HeartPulse, Zap, RefreshCw, User, X
} from "lucide-react";
import { cn, renderMarkdown } from "../utils.js";

// Use relative API path — in production the backend serves the frontend
const BASE = "";

const SAMPLE_PROMPTS = [
  "I have fever, headache and body ache since 2 days",
  "Mujhe bukhar hai aur gala dard kar raha hai",
  "Suggest Indian diet plan for weight loss",
  "I feel nauseous and have loose motions since morning",
];

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 px-4 py-2">
      <div className="ai-avatar">
        <Stethoscope className="w-4 h-4" />
      </div>
      <div className="bubble-ai flex items-center gap-1 px-4 py-3">
        <span className="dot" />
        <span className="dot" style={{ animationDelay: "0.2s" }} />
        <span className="dot" style={{ animationDelay: "0.4s" }} />
      </div>
    </div>
  );
}

function AIMessage({ content, isStreaming }) {
  return (
    <div className="flex items-start gap-2 px-4 py-1">
      <div className="ai-avatar mt-1">
        <Stethoscope className="w-4 h-4" />
      </div>
      <div className="bubble-ai max-w-[75%]">
        <div
          className="message-body"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
        />
        {isStreaming && <span className="cursor" />}
      </div>
    </div>
  );
}

function UserMessage({ content }) {
  return (
    <div className="flex justify-end px-4 py-1">
      <div className="bubble-user max-w-[75%]">
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{content}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [language, setLanguage] = useState("English"); // English | Hindi | Hinglish
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [vitals, setVitals] = useState({ age: "", gender: "Male", weight: "", history: "" });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/api/openai/conversations`);
      const data = await res.json();
      setConversations(data);
    } catch { /* ignore */ }
    finally { setLoadingConvs(false); }
  }, []);

  useEffect(() => { fetchConversations(); }, [fetchConversations]);

  const loadConversation = async (id) => {
    setActiveId(id);
    setMessages([]);
    try {
      const res = await fetch(`${BASE}/api/openai/conversations/${id}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch { /* ignore */ }
  };

  const deleteConversation = async (id, e) => {
    e.stopPropagation();
    await fetch(`${BASE}/api/openai/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) { setActiveId(null); setMessages([]); }
  };

  const sendMessage = async (text, convId) => {
    const content = text.trim();
    if (!content || isStreaming) return;

    let targetId = convId ?? activeId;

    if (!targetId) {
      try {
        const res = await fetch(`${BASE}/api/openai/conversations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: content.slice(0, 60) }),
        });
        const newConv = await res.json();
        targetId = newConv.id;
        setActiveId(targetId);
        setConversations((prev) => [newConv, ...prev]);
      } catch { return; }
    }

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content }]);  // show clean msg in UI
    setIsStreaming(true);
    setMessages((prev) => [...prev, { role: "assistant", content: "", isStreaming: true }]);

    abortRef.current = new AbortController();

    // Prepend language tag for the API (not shown in UI)
    const apiContent = `[LANGUAGE: ${language}] ${content}`;

    try {
      const response = await fetch(`${BASE}/api/openai/conversations/${targetId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: apiContent, vitals }),
        signal: abortRef.current.signal,
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                accumulated += data.content;
                const snapshot = accumulated;
                setMessages((prev) => {
                  const next = [...prev];
                  next[next.length - 1] = { role: "assistant", content: snapshot, isStreaming: true };
                  return next;
                });
              }
              if (data.done || data.error) {
                const finalContent = data.error ? "Sorry, I encountered an error. Please try again." : accumulated;
                setMessages((prev) => {
                  const next = [...prev];
                  next[next.length - 1] = { role: "assistant", content: finalContent, isStreaming: false };
                  return next;
                });
              }
            } catch { /* skip */ }
          }
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: "Sorry, something went wrong. Please try again.", isStreaming: false };
          return next;
        });
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      inputRef.current?.focus();
      if (targetId) fetchConversations();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeId);

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className={cn("sidebar", sidebarOpen ? "sidebar-open" : "sidebar-closed")}>
        <div className="sidebar-header">
          <div className="flex items-center gap-2">
            <div className="brand-icon">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h1 className="brand-name">NutriAI</h1>
              <p className="brand-tag">Health Assistant</p>
            </div>
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen((v) => !v)}>
            <ChevronRight className={cn("w-4 h-4 transition-transform", sidebarOpen ? "rotate-180" : "")} />
          </button>
        </div>

        <button
          className="new-chat-btn"
          onClick={() => { setActiveId(null); setMessages([]); }}
        >
          <PlusCircle className="w-4 h-4" /> New Consultation
        </button>

        <p className="conv-section-label">Recent Consultations</p>
        <div className="conv-list">
          {loadingConvs ? (
            <div className="flex items-center justify-center py-8 text-sidebar-muted">
              <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Loading...
            </div>
          ) : conversations.length === 0 ? (
            <div className="empty-convs">
              <MessageSquare className="w-6 h-6 mb-2 opacity-40" />
              <p>No consultations yet</p>
              <p className="text-xs mt-1 opacity-60">Start a new one above</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                role="button"
                tabIndex={0}
                className={cn("conv-item", activeId === conv.id && "conv-item-active")}
                onClick={() => loadConversation(conv.id)}
                onKeyDown={(e) => e.key === "Enter" && loadConversation(conv.id)}
              >
                <MessageSquare className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                <span className="conv-title">{conv.title}</span>
                <button className="delete-btn" onClick={(e) => deleteConversation(conv.id, e)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* MAIN CHAT */}
      <main className="chat-main">
        {/* Header */}
        <div className="chat-header">
          {!sidebarOpen && (
            <button className="sidebar-toggle-sm" onClick={() => setSidebarOpen(true)}>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className="chat-header-avatar">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h2 className="chat-header-title">
                {activeConv ? activeConv.title : "NutriAI Health Assistant"}
              </h2>
              <p className="online-badge">
                <span className="online-dot" /> AI Online • Ready to Help
              </p>
            </div>
          </div>
          <div className="header-badge">
            <button
              onClick={() => setShowVitalsModal(true)}
              className="lang-btn"
              style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginRight: "0.5rem" }}
              title="Patient Profile"
            >
              <User className="w-4 h-4" /> PROFILE
            </button>
            {/* Language Selector */}
            <div className="lang-selector">
              {["English", "Hindi", "Hinglish"].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={cn("lang-btn", language === lang && "lang-btn-active")}
                  title={lang === "Hindi" ? "हिंदी में जवाब" : lang === "Hinglish" ? "Hinglish mein" : "English reply"}
                >
                  {lang === "English" ? "EN" : lang === "Hindi" ? "हि" : "HE"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="messages-area">
          {messages.length === 0 && !isStreaming ? (
            <div className="welcome-screen">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="welcome-card"
              >
                <motion.div
                  className="welcome-icon"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
                >
                  <HeartPulse className="w-11 h-11" />
                </motion.div>
                <h2 className="welcome-title">Your AI <span>Health Assistant</span></h2>
                <p className="welcome-sub">
                  Tell me your symptoms and get instant advice — possible conditions, Indian diet plan, and home remedies. No lengthy questions!
                </p>
                <div className="welcome-stats">
                  <div className="stat-item">
                    <span className="stat-value">8+</span>
                    <span className="stat-label">Diseases</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">100%</span>
                    <span className="stat-label">Indian Diet</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">Fast</span>
                    <span className="stat-label">Responses</span>
                  </div>
                </div>
                <div className="prompt-chips">
                  {SAMPLE_PROMPTS.map((p, i) => (
                    <motion.button
                      key={p}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.07 }}
                      className="prompt-chip"
                      onClick={() => { setInput(p); sendMessage(p); }}
                    >
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      {p}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </div>
          ) : (
            <div className="messages-list">
              <AnimatePresence initial={false}>
                {messages.map((msg, i) =>
                  msg.role === "user" ? (
                    <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
                      <UserMessage content={msg.content} />
                    </motion.div>
                  ) : (
                    <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
                      {msg.content || msg.isStreaming ? (
                        <AIMessage content={msg.content} isStreaming={msg.isStreaming} />
                      ) : null}
                    </motion.div>
                  )
                )}
              </AnimatePresence>
              {isStreaming && messages[messages.length - 1]?.role === "user" && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="input-bar">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your symptoms... (e.g. fever, body ache since 2 days)"
              rows={1}
              disabled={isStreaming}
              className="chat-input"
              style={{ resize: "none" }}
              onInput={(e) => {
                const t = e.currentTarget;
                t.style.height = "auto";
                t.style.height = Math.min(t.scrollHeight, 120) + "px";
              }}
            />
            <button
              disabled={!input.trim() || isStreaming}
              onClick={() => sendMessage(input)}
              className="send-btn"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="disclaimer">
            NutriAI provides health guidance, not medical diagnosis. Always consult a qualified doctor.
          </p>
        </div>
      </main>

      {/* Vitals Modal */}
      {showVitalsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[hsl(220,18%,12%)] border border-[hsl(220,15%,18%)] rounded-2xl shadow-2xl p-6 relative"
          >
            <button
              onClick={() => setShowVitalsModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-[hsl(168,75%,38%)]/20 flex items-center justify-center text-[hsl(168,75%,42%)]">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Patient Profile</h3>
                <p className="text-sm text-gray-400">Helps AI personalize medical advice</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Age</label>
                  <input
                    type="number"
                    value={vitals.age}
                    onChange={(e) => setVitals({ ...vitals, age: e.target.value })}
                    className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[hsl(168,75%,42%)] outline-none"
                    placeholder="e.g. 25"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Gender</label>
                  <select
                    value={vitals.gender}
                    onChange={(e) => setVitals({ ...vitals, gender: e.target.value })}
                    className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[hsl(168,75%,42%)] outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Weight (kg)</label>
                <input
                  type="number"
                  value={vitals.weight}
                  onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                  className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white outline-none focus:outline-none focus:border-[hsl(168,75%,42%)]"
                  placeholder="e.g. 65"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Medical History (Optional)</label>
                <textarea
                  value={vitals.history}
                  onChange={(e) => setVitals({ ...vitals, history: e.target.value })}
                  className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white outline-none focus:outline-none focus:border-[hsl(168,75%,42%)] resize-none h-20"
                  placeholder="e.g. Diabetes, BP, Asthma..."
                />
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={() => setShowVitalsModal(false)}
                className="w-full bg-gradient-to-r from-[hsl(168,75%,38%)] to-[hsl(168,55%,26%)] text-white font-semibold py-2.5 rounded-xl shadow-[0_4px_16px_hsl(168,75%,42%/0.4)] hover:scale-[1.02] transition-transform"
              >
                Save Profile
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
