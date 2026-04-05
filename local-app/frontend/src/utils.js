// Simple markdown renderer
export function renderMarkdown(text) {
  if (!text) return "";
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>');

  // Bold and italic
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Inline code
  html = html.replace(/`(.+?)`/g, "<code>$1</code>");

  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr class="md-hr" />');

  // Bullet lists
  html = html.replace(/^\* (.+)$/gm, "<li>$1</li>");
  html = html.replace(/^• (.+)$/gm, "<li>$1</li>");
  html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>)/s, '<ul class="md-list">$1</ul>');

  // Paragraphs
  html = html
    .split("\n\n")
    .map((block) => {
      if (block.startsWith("<h") || block.startsWith("<ul") || block.startsWith("<hr")) return block;
      if (block.trim() === "") return "";
      return `<p class="md-p">${block.replace(/\n/g, "<br/>")}</p>`;
    })
    .join("\n");

  return html;
}

// Class name utility
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
