import { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + "px";
    }
  }, [text]);

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 bg-background/80 backdrop-blur-xl border-t border-border relative z-10">
      <div className="max-w-4xl mx-auto relative flex items-end bg-card border border-border/60 shadow-sm rounded-3xl p-2 transition-all duration-200 focus-within:ring-4 focus-within:ring-primary/10 focus-within:border-primary/50">
        
        <div className="p-3 text-muted-foreground">
          <Sparkles className="w-5 h-5" />
        </div>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe your symptoms or ask a health question..."
          className="flex-1 max-h-[120px] bg-transparent border-0 focus:ring-0 resize-none py-3 px-1 text-foreground placeholder:text-muted-foreground/70 overflow-y-auto no-scrollbar outline-none"
          rows={1}
          disabled={disabled}
        />

        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className={cn(
            "p-3 rounded-2xl flex items-center justify-center transition-all duration-200 m-1 flex-shrink-0",
            text.trim() && !disabled
              ? "bg-primary text-primary-foreground shadow-md hover:scale-105 active:scale-95"
              : "bg-muted text-muted-foreground/50 cursor-not-allowed"
          )}
        >
          <Send className="w-5 h-5 ml-0.5" />
        </button>
      </div>
      <div className="text-center mt-3">
        <p className="text-xs text-muted-foreground">
          NutriAI can make mistakes. Always consult a qualified healthcare professional for medical emergencies.
        </p>
      </div>
    </div>
  );
}
