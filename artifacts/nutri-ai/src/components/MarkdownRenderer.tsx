import React from "react";

interface MarkdownRendererProps {
  content: string;
}

/**
 * A lightweight custom markdown renderer specifically tuned for the AI's output format.
 * Handles bolding, basic lists, and headers without heavy external dependencies.
 */
export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split by double newlines for paragraphs
  const blocks = content.split(/\n\n+/);

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-foreground/90">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        
        // Headers (e.g. **Possible Conditions**)
        if (trimmed.startsWith("**") && trimmed.endsWith("**") && !trimmed.includes("\n")) {
          return (
            <h3 key={i} className="text-lg font-bold text-foreground mt-6 mb-2">
              {trimmed.slice(2, -2)}
            </h3>
          );
        }

        // Unordered Lists (bullet points or dash)
        if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
          const items = trimmed.split("\n");
          return (
            <ul key={i} className="space-y-2 my-3 pl-1">
              {items.map((item, j) => {
                // Remove the bullet character
                const cleanItem = item.replace(/^[-•]\s*/, "");
                return (
                  <li key={j} className="flex items-start gap-2">
                    <span className="text-primary mt-1 text-xs">●</span>
                    <span>{renderInline(cleanItem)}</span>
                  </li>
                );
              })}
            </ul>
          );
        }

        // Regular paragraph
        return (
          <p key={i} className="whitespace-pre-wrap">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

// Helper to render bold text inside blocks
function renderInline(text: string) {
  // Split by **bold**
  const parts = text.split(/(\*\*.*?\*\*)/g);
  
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
