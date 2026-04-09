import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusCircle, MessageSquare, Trash2, Send, ChevronRight,
  Stethoscope, HeartPulse, Zap, RefreshCw, User, X, Scale, Leaf
} from "lucide-react";
import { cn, renderMarkdown } from "../utils.js";

const BASE = "";

const NORMAL_PROMPTS = [
  "I have fever, headache and body ache since 2 days",
  "Mujhe bukhar hai aur gala dard kar raha hai",
  "Suggest Indian diet plan for weight loss",
  "I feel nauseous and have loose motions since morning",
];

const AYURVEDIC_PROMPTS = [
  "Dry skin, anxiety and cold hands — Ayurvedic remedy?",
  "Mujhe acidity aur pitta dosha ki problem hai",
  "Best Ayurvedic herbs for boosting immunity",
  "Kapha prakriti ke liye weight loss tips batao",
];

// ─── Typing Indicator ───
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

// ─── AI Message ───
function AIMessage({ content, isStreaming, mode }) {
  const isAyurvedic = mode === "ayurvedic";
  return (
    <div className="flex items-start gap-2 px-4 py-1">
      <div className={cn("ai-avatar mt-1", isAyurvedic && "ai-avatar-ayurvedic")}>
        {isAyurvedic ? <Leaf className="w-4 h-4" /> : <Stethoscope className="w-4 h-4" />}
      </div>
      <div className="bubble-ai max-w-[75%]">
        <div className="message-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
        {isStreaming && <span className="cursor" />}
        {!isStreaming && content && (
          <div className="disclaimer-banner">
            ⚠️ <strong>AI Guidance Only</strong> — Ye medical diagnosis nahi hai. Serious symptoms hain toh qualified doctor se zaroor milein.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── User Message ───
function UserMessage({ content }) {
  return (
    <div className="flex justify-end px-4 py-1">
      <div className="bubble-user max-w-[75%]">
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{content}</p>
      </div>
    </div>
  );
}

// ─── BMI Calculator Modal ───
function BMICalculator({ onClose }) {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bmiResult, setBmiResult] = useState(null);

  const getBMIInfo = (bmi) => {
    if (bmi < 18.5) return {
      label: "Underweight", color: "#60a5fa", bg: "rgba(59,130,246,0.08)",
      borderColor: "rgba(59,130,246,0.25)", emoji: "🔵", segment: 0,
      tip: "Protein-rich foods badhaao — dal, paneer, ghee, dry fruits, banana. Strength training bhi helpful hoga.",
    };
    if (bmi < 25) return {
      label: "Normal Weight", color: "hsl(140,65%,50%)", bg: "rgba(34,197,94,0.08)",
      borderColor: "rgba(34,197,94,0.25)", emoji: "🟢", segment: 1,
      tip: "Excellent! Seasonal vegetables, dal-chawal, dahi se balanced diet maintain karo.",
    };
    if (bmi < 30) return {
      label: "Overweight", color: "hsl(38,90%,55%)", bg: "rgba(245,158,11,0.08)",
      borderColor: "rgba(245,158,11,0.25)", emoji: "🟡", segment: 2,
      tip: "Maida aur white rice kam karo. Roz 30 min walk karo. Jeera water aur green tea try karo.",
    };
    return {
      label: "Obese", color: "hsl(0,72%,60%)", bg: "rgba(239,68,68,0.08)",
      borderColor: "rgba(239,68,68,0.25)", emoji: "🔴", segment: 3,
      tip: "Doctor se zaroor milein. Low-carb Indian diet — 2 roti limit, zyada salads aur dal. Swimming shuru karo.",
    };
  };

  const calculate = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);
    if (!h || !w || h <= 0 || w <= 0) return;
    setBmiResult((w / (h * h)).toFixed(1));
  };

  const info = bmiResult ? getBMIInfo(parseFloat(bmiResult)) : null;
  const gaugePercent = bmiResult
    ? Math.max(0, Math.min(100, ((parseFloat(bmiResult) - 10) / 30) * 100))
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bmi-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="bmi-close-btn"><X className="w-5 h-5" /></button>

        <div className="flex items-center gap-3 mb-6">
          <div className="bmi-header-icon"><Scale className="w-5 h-5" /></div>
          <div>
            <h3 className="text-lg font-bold text-white">BMI Calculator</h3>
            <p className="text-sm" style={{ color: "hsl(215,20%,50%)" }}>Body Mass Index — WHO + Indian Standards</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="bmi-label">Height (cm)</label>
            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && calculate()}
              placeholder="e.g. 170" className="bmi-input" />
          </div>
          <div>
            <label className="bmi-label">Weight (kg)</label>
            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && calculate()}
              placeholder="e.g. 65" className="bmi-input" />
          </div>
        </div>

        <button onClick={calculate} className="bmi-calc-btn">Calculate BMI</button>

        <AnimatePresence>
          {bmiResult && info && (
            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }} className="bmi-result"
              style={{ background: info.bg, borderColor: info.borderColor }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-4xl font-black" style={{ color: info.color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                    {bmiResult}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "hsl(215,15%,50%)" }}>kg/m²</div>
                </div>
                <div className="bmi-badge" style={{ color: info.color, borderColor: info.borderColor, background: info.bg }}>
                  {info.emoji} {info.label}
                </div>
              </div>

              {/* Segmented gauge */}
              <div className="bmi-gauge-track">
                <div className="bmi-gauge-segments">
                  {["#3b82f6","hsl(140,65%,40%)","hsl(38,90%,48%)","hsl(0,72%,50%)"].map((c, i) => (
                    <div key={i} style={{
                      flex: [1.7,1.3,1,1][i], background: c,
                      opacity: info.segment === i ? 1 : 0.3, transition: "opacity 0.3s",
                      borderRadius: i === 0 ? "4px 0 0 4px" : i === 3 ? "0 4px 4px 0" : "0"
                    }} />
                  ))}
                </div>
                <motion.div
                  className="bmi-needle"
                  animate={{ left: `${gaugePercent}%` }}
                  transition={{ type: "spring", stiffness: 180, damping: 18 }}
                  style={{ background: info.color }}
                />
              </div>
              <div className="bmi-gauge-labels">
                <span>&lt;18.5</span><span>18.5–25</span><span>25–30</span><span>30+</span>
              </div>
              <div className="bmi-tip">💡 {info.tip}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

// ─── Main Home Component ───
export default function Home() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [language, setLanguage] = useState("English");
  const [mode, setMode] = useState("normal"); // "normal" | "ayurvedic"
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [showBMI, setShowBMI] = useState(false);
  const [vitals, setVitals] = useState({ age: "", gender: "Male", weight: "", history: "" });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const isAyurvedic = mode === "ayurvedic";
  const SAMPLE_PROMPTS = isAyurvedic ? AYURVEDIC_PROMPTS : NORMAL_PROMPTS;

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
    setMessages((prev) => [...prev, { role: "user", content }]);
    setIsStreaming(true);
    setMessages((prev) => [...prev, { role: "assistant", content: "", isStreaming: true, mode }]);
    abortRef.current = new AbortController();
    const apiContent = `[LANGUAGE: ${language}] ${content}`;

    try {
      const response = await fetch(`${BASE}/api/openai/conversations/${targetId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: apiContent, vitals, mode }),
        signal: abortRef.current.signal,
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        for (const line of text.split("\n")) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                accumulated += data.content;
                const snapshot = accumulated;
                setMessages((prev) => {
                  const next = [...prev];
                  next[next.length - 1] = { role: "assistant", content: snapshot, isStreaming: true, mode };
                  return next;
                });
              }
              if (data.done || data.error) {
                const finalContent = data.error ? "Sorry, an error occurred. Please try again." : accumulated;
                setMessages((prev) => {
                  const next = [...prev];
                  next[next.length - 1] = { role: "assistant", content: finalContent, isStreaming: false, mode };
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
          next[next.length - 1] = { role: "assistant", content: "Sorry, something went wrong. Please try again.", isStreaming: false, mode };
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
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const activeConv = conversations.find((c) => c.id === activeId);

  return (
    <div className={cn("app-shell", isAyurvedic && "ayurvedic-theme")}>
      {/* ── SIDEBAR ── */}
      <aside className={cn("sidebar", sidebarOpen ? "sidebar-open" : "sidebar-closed")}>
        <div className="sidebar-header">
          <div className="flex items-center gap-2">
            <div className={cn("brand-icon", isAyurvedic && "brand-icon-ayurvedic")}>
              {isAyurvedic ? <Leaf className="w-5 h-5" /> : <HeartPulse className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="brand-name">NutriAI</h1>
              <p className={cn("brand-tag", isAyurvedic && "brand-tag-ayurvedic")}>
                {isAyurvedic ? "Ayurvedic Vaidya" : "Health Assistant"}
              </p>
            </div>
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen((v) => !v)}>
            <ChevronRight className={cn("w-4 h-4 transition-transform", sidebarOpen ? "rotate-180" : "")} />
          </button>
        </div>

        <button className="new-chat-btn" onClick={() => { setActiveId(null); setMessages([]); }}>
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
              <div key={conv.id} role="button" tabIndex={0}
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

      {/* ── MAIN CHAT ── */}
      <main className="chat-main">
        {/* Header */}
        <div className="chat-header">
          {!sidebarOpen && (
            <button className="sidebar-toggle-sm" onClick={() => setSidebarOpen(true)}>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className={cn("chat-header-avatar", isAyurvedic && "chat-header-avatar-ayurvedic")}>
              {isAyurvedic ? <Leaf className="w-5 h-5" /> : <Stethoscope className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="chat-header-title">
                {activeConv ? activeConv.title : (isAyurvedic ? "NutriAI Ayurvedic Vaidya" : "NutriAI Health Assistant")}
              </h2>
              <p className={cn("online-badge", isAyurvedic && "online-badge-ayurvedic")}>
                <span className={cn("online-dot", isAyurvedic && "online-dot-ayurvedic")} />
                {isAyurvedic ? "Vaidya Online • Ayurvedic Mode" : "AI Online • Ready to Help"}
              </p>
            </div>
          </div>

          <div className="header-badge">
            {/* BMI Button */}
            <button onClick={() => setShowBMI(true)} className="bmi-header-btn" title="BMI Calculator">
              <Scale className="w-4 h-4" /> BMI
            </button>

            {/* Profile Button */}
            <button onClick={() => setShowVitalsModal(true)} className="lang-btn"
              style={{ display: "flex", alignItems: "center", gap: "0.4rem" }} title="Patient Profile">
              <User className="w-4 h-4" /> PROFILE
            </button>

            {/* Mode Selector */}
            <div className="mode-selector">
              <button onClick={() => setMode("normal")}
                className={cn("mode-btn", mode === "normal" && "mode-btn-active-normal")} title="Allopathic / Normal Mode">
                💊 Normal
              </button>
              <button onClick={() => setMode("ayurvedic")}
                className={cn("mode-btn", mode === "ayurvedic" && "mode-btn-active-ayurvedic")} title="Ayurvedic Mode">
                🌿 Ayurvedic
              </button>
            </div>

            {/* Language Selector */}
            <div className="lang-selector">
              {["English", "Hindi", "Hinglish"].map((lang) => (
                <button key={lang} onClick={() => setLanguage(lang)}
                  className={cn("lang-btn", language === lang && "lang-btn-active")}
                  title={lang === "Hindi" ? "हिंदी में जवाब" : lang === "Hinglish" ? "Hinglish mein" : "English reply"}>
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
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }} className="welcome-card">
                <motion.div className={cn("welcome-icon", isAyurvedic && "welcome-icon-ayurvedic")}
                  initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}>
                  {isAyurvedic ? <Leaf className="w-11 h-11" /> : <HeartPulse className="w-11 h-11" />}
                </motion.div>

                <h2 className="welcome-title">
                  {isAyurvedic
                    ? <><span className="ayurvedic-gradient">Ayurvedic</span> Vaidya</>
                    : <>Your AI <span>Health Assistant</span></>}
                </h2>
                <p className="welcome-sub">
                  {isAyurvedic
                    ? "Dosha analysis, Ayurvedic herbs, Sattvic diet aur Panchakarma guidance — 5000 saal purani Indian healing science ke saath."
                    : "Tell me your symptoms and get instant advice — possible conditions, Indian diet plan, and home remedies."}
                </p>

                <div className="welcome-stats">
                  {isAyurvedic ? (
                    <>
                      <div className="stat-item"><span className="stat-value ayurvedic-stat">3</span><span className="stat-label">Doshas</span></div>
                      <div className="stat-item"><span className="stat-value ayurvedic-stat">50+</span><span className="stat-label">Herbs</span></div>
                      <div className="stat-item"><span className="stat-value ayurvedic-stat">5000+</span><span className="stat-label">Yr History</span></div>
                    </>
                  ) : (
                    <>
                      <div className="stat-item"><span className="stat-value">8+</span><span className="stat-label">Diseases</span></div>
                      <div className="stat-item"><span className="stat-value">100%</span><span className="stat-label">Indian Diet</span></div>
                      <div className="stat-item"><span className="stat-value">Fast</span><span className="stat-label">Responses</span></div>
                    </>
                  )}
                </div>

                <div className="prompt-chips">
                  {SAMPLE_PROMPTS.map((p, i) => (
                    <motion.button key={p} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.07 }}
                      className={cn("prompt-chip", isAyurvedic && "prompt-chip-ayurvedic")}
                      onClick={() => { setInput(p); sendMessage(p); }}>
                      <Zap className="w-3.5 h-3.5 shrink-0" />{p}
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
                      {(msg.content || msg.isStreaming) && (
                        <AIMessage content={msg.content} isStreaming={msg.isStreaming} mode={msg.mode || mode} />
                      )}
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
          <div className={cn("input-wrapper", isAyurvedic && "input-wrapper-ayurvedic")}>
            <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown} rows={1} disabled={isStreaming} className="chat-input"
              style={{ resize: "none" }}
              placeholder={isAyurvedic
                ? "Apne symptoms ya dosha describe karein... (e.g. dry skin, anxiety, acidity)"
                : "Describe your symptoms... (e.g. fever, body ache since 2 days)"}
              onInput={(e) => {
                const t = e.currentTarget; t.style.height = "auto";
                t.style.height = Math.min(t.scrollHeight, 120) + "px";
              }}
            />
            <button disabled={!input.trim() || isStreaming} onClick={() => sendMessage(input)}
              className={cn("send-btn", isAyurvedic && "send-btn-ayurvedic")}>
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="disclaimer">
            NutriAI provides health guidance, not medical diagnosis. Always consult a qualified doctor.
          </p>
        </div>
      </main>

      {/* ── BMI Modal ── */}
      <AnimatePresence>{showBMI && <BMICalculator onClose={() => setShowBMI(false)} />}</AnimatePresence>

      {/* ── Vitals Modal ── */}
      {showVitalsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[hsl(220,18%,12%)] border border-[hsl(220,15%,18%)] rounded-2xl shadow-2xl p-6 relative">
            <button onClick={() => setShowVitalsModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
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
                  <input type="number" value={vitals.age} onChange={(e) => setVitals({ ...vitals, age: e.target.value })}
                    className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[hsl(168,75%,42%)] outline-none"
                    placeholder="e.g. 25" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Gender</label>
                  <select value={vitals.gender} onChange={(e) => setVitals({ ...vitals, gender: e.target.value })}
                    className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[hsl(168,75%,42%)] outline-none">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Weight (kg)</label>
                <input type="number" value={vitals.weight} onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                  className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white outline-none focus:outline-none focus:border-[hsl(168,75%,42%)]"
                  placeholder="e.g. 65" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Medical History (Optional)</label>
                <textarea value={vitals.history} onChange={(e) => setVitals({ ...vitals, history: e.target.value })}
                  className="w-full bg-[hsl(220,20%,9%)] border border-[hsl(220,15%,18%)] rounded-lg px-3 py-2 text-white outline-none focus:outline-none focus:border-[hsl(168,75%,42%)] resize-none h-20"
                  placeholder="e.g. Diabetes, BP, Asthma..." />
              </div>
            </div>
            <div className="mt-6">
              <button onClick={() => setShowVitalsModal(false)}
                className="w-full bg-gradient-to-r from-[hsl(168,75%,38%)] to-[hsl(168,55%,26%)] text-white font-semibold py-2.5 rounded-xl shadow-[0_4px_16px_hsl(168,75%,42%/0.4)] hover:scale-[1.02] transition-transform">
                Save Profile
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
