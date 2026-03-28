import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, User, Bot, Loader2, ArrowRight } from "lucide-react";
import { useChatWithAI, ChatMessage } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface ChatPanelProps {
  onSuggestAnalysis: (symptoms: string[]) => void;
}

export function ChatPanel({ onSuggestAnalysis }: ChatPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I'm NutriAI. Tell me what's bothering you today, and I can help figure out what symptoms you should analyze." }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMutation = useChatWithAI({
    mutation: {
      onSuccess: (data) => {
        setHistory(prev => [...prev, { role: "assistant", content: data.reply }]);
      },
      onError: () => {
        setHistory(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting right now. Please try again." }]);
      }
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, chatMutation.isPending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    setHistory(prev => [...prev, userMsg]);
    setInput("");

    // Send history without the current typing message to keep payload clean
    chatMutation.mutate({
      data: {
        message: userMsg.content,
        history: history.slice(-5) // Send last 5 context messages
      }
    });
  };

  const handleSuggestClick = () => {
    if (chatMutation.data?.suggest_full_analysis && chatMutation.data.detected_symptoms.length > 0) {
      onSuggestAnalysis(chatMutation.data.detected_symptoms);
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 md:bottom-8 md:right-8 z-40",
          "w-16 h-16 rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/30",
          "flex items-center justify-center transition-all duration-300",
          isOpen ? "opacity-0 scale-50 pointer-events-none" : "opacity-100 scale-100"
        )}
      >
        <MessageSquare className="w-7 h-7" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full animate-pulse border-2 border-background" />
      </motion.button>

      {/* Chat Panel Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-50 w-[calc(100vw-2rem)] md:w-[400px] h-[600px] max-h-[calc(100vh-2rem)] bg-card border border-border shadow-2xl shadow-black/10 rounded-3xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-border bg-primary/5 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">NutriAI Assistant</h3>
                  <p className="text-xs text-primary font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Online
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-background rounded-full transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50">
              {history.map((msg, i) => (
                <div key={i} className={cn(
                  "flex gap-3 max-w-[85%]",
                  msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                )}>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                    msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                  )}>
                    {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={cn(
                    "p-3.5 rounded-2xl text-sm leading-relaxed",
                    msg.role === "user" 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "bg-card border border-border shadow-sm rounded-tl-sm text-foreground"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {chatMutation.isPending && (
                <div className="flex gap-3 max-w-[85%] mr-auto">
                  <div className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-4 rounded-2xl bg-card border border-border shadow-sm rounded-tl-sm flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                  </div>
                </div>
              )}

              {/* Suggestion Action Card */}
              {!chatMutation.isPending && chatMutation.data?.suggest_full_analysis && chatMutation.data.detected_symptoms.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mx-auto w-[90%] bg-primary/10 border border-primary/20 rounded-2xl p-4 mt-4"
                >
                  <p className="text-sm font-medium text-primary-foreground/90 text-foreground mb-3">
                    I noticed symptoms that should be analyzed further:
                    <span className="block mt-1 font-bold text-primary">
                      {chatMutation.data.detected_symptoms.join(", ")}
                    </span>
                  </p>
                  <button
                    onClick={handleSuggestClick}
                    className="w-full py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
                  >
                    Start Full Analysis <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border bg-card">
              <form onSubmit={handleSend} className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Type your symptoms..."
                  className="w-full pl-4 pr-12 py-3.5 bg-background border border-border rounded-2xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                  disabled={chatMutation.isPending}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || chatMutation.isPending}
                  className="absolute right-2 p-2 bg-primary text-primary-foreground rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
