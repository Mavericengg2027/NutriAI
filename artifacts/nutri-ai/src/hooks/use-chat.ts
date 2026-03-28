import { useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  type OpenaiMessage
} from "@workspace/api-client-react";

export type LocalMessage = Omit<OpenaiMessage, 'id' | 'conversationId'> & {
  id?: number | string;
  conversationId?: number;
  isStreaming?: boolean;
};

export function useChat() {
  const queryClient = useQueryClient();
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  // Fetch conversations list
  const { data: conversations = [], isLoading: isLoadingConversations } = useListOpenaiConversations();

  // Mutations
  const createConv = useCreateOpenaiConversation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/openai/conversations"] });
      }
    }
  });

  const deleteConv = useDeleteOpenaiConversation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/openai/conversations"] });
      }
    }
  });

  // Fetch active conversation messages
  const { data: activeConv, isLoading: isLoadingMessages } = useGetOpenaiConversation(
    activeConvId as number,
    { query: { enabled: !!activeConvId } }
  );

  // Sync server messages to local state when active conversation loads
  useEffect(() => {
    if (activeConv?.messages && !isStreaming) {
      setMessages(activeConv.messages);
    }
  }, [activeConv, isStreaming]);

  const createNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
  };

  const deleteChat = async (id: number) => {
    await deleteConv.mutateAsync({ id });
    if (activeConvId === id) {
      createNewChat();
    }
  };

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isStreaming) return;

    let targetId = activeConvId;

    // 1. Create a new conversation if none is active
    if (!targetId) {
      const title = content.length > 40 ? content.slice(0, 40) + "..." : content;
      const newConv = await createConv.mutateAsync({ data: { title } });
      targetId = newConv.id;
      setActiveConvId(targetId);
    }

    // 2. Optimistically add user message
    const tempUserId = `temp-user-${Date.now()}`;
    const userMsg: LocalMessage = {
      id: tempUserId,
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);

    // 3. Add placeholder streaming AI message
    const tempAiId = `temp-ai-${Date.now()}`;
    const aiMsgPlaceholder: LocalMessage = {
      id: tempAiId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      isStreaming: true
    };
    setMessages(prev => [...prev, aiMsgPlaceholder]);
    setIsStreaming(true);

    try {
      // 4. Send request and process SSE stream
      const res = await fetch(`/api/openai/conversations/${targetId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6);
            if (!dataStr.trim()) continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                aiText += data.content;
                setMessages(prev =>
                  prev.map(m => (m.id === tempAiId ? { ...m, content: aiText } : m))
                );
              }
              if (data.done) {
                setMessages(prev =>
                  prev.map(m => (m.id === tempAiId ? { ...m, isStreaming: false } : m))
                );
                setIsStreaming(false);
                // Invalidate query to ensure next reload gets real DB IDs
                queryClient.invalidateQueries({ queryKey: [`/api/openai/conversations/${targetId}`] });
              }
              if (data.error) {
                setMessages(prev =>
                  prev.map(m =>
                    m.id === tempAiId
                      ? { ...m, content: aiText + "\n\n**Error:** " + data.error, isStreaming: false }
                      : m
                  )
                );
                setIsStreaming(false);
              }
            } catch (e) {
              console.error("Failed to parse SSE line", line, e);
            }
          }
        }
      }
    } catch (err) {
      console.error("Streaming error:", err);
      setIsStreaming(false);
      setMessages(prev =>
        prev.map(m =>
          m.id === tempAiId
            ? { ...m, content: m.content + "\n\n*(Connection interrupted)*", isStreaming: false }
            : m
        )
      );
    }
  }, [activeConvId, isStreaming, createConv, queryClient]);

  return {
    conversations,
    activeConvId,
    setActiveConvId,
    messages,
    isStreaming,
    isLoadingConversations,
    isLoadingMessages: isLoadingMessages && !isStreaming,
    createNewChat,
    deleteChat,
    sendMessage
  };
}
