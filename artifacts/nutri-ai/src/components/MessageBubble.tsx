import { motion } from "framer-motion";
import { User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { MarkdownRenderer } from "./MarkdownRenderer";
import type { LocalMessage } from "@/hooks/use-chat";

interface MessageBubbleProps {
  message: LocalMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn(
        "flex w-full mb-6",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div className={cn(
        "flex max-w-[85%] sm:max-w-[75%] gap-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        
        {/* Avatar */}
        <div className={cn(
          "w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 mt-1 shadow-sm",
          isUser 
            ? "bg-primary/20 text-primary" 
            : "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-primary/20"
        )}>
          {isUser ? (
            <User className="w-5 h-5" />
          ) : (
            <img 
              src={`${import.meta.env.BASE_URL}images/avatar-ai.png`} 
              alt="AI" 
              className="w-full h-full object-cover rounded-2xl" 
            />
          )}
        </div>

        {/* Message Content */}
        <div className={cn(
          "px-5 py-4 rounded-[1.5rem] shadow-sm relative group",
          isUser 
            ? "bg-primary text-primary-foreground rounded-tr-sm" 
            : "bg-card border border-border/50 text-foreground rounded-tl-sm"
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <>
              {message.content ? (
                <MarkdownRenderer content={message.content} />
              ) : (
                // Typing Indicator
                <div className="flex gap-1.5 items-center h-6 px-1">
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2 h-2 rounded-full bg-primary/60" />
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 rounded-full bg-primary/60" />
                  <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 rounded-full bg-primary/60" />
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </motion.div>
  );
}
