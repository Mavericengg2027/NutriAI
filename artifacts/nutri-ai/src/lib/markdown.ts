export function renderMarkdown(text: string): string {
  if (!text) return "";

  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  html = html
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>");

  const lines = html.split("\n");
  const result: string[] = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith("• ") || trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (!inList) {
        result.push('<ul class="md-list">');
        inList = true;
      }
      result.push(`<li>${trimmed.slice(2)}</li>`);
    } else if (/^\d+\.\s/.test(trimmed)) {
      if (!inList) {
        result.push('<ol class="md-list md-ol">');
        inList = true;
      }
      result.push(`<li>${trimmed.replace(/^\d+\.\s/, "")}</li>`);
    } else {
      if (inList) {
        result.push(inList ? "</ul>" : "</ol>");
        inList = false;
      }

      if (trimmed.startsWith("### ")) {
        result.push(`<h3 class="md-h3">${trimmed.slice(4)}</h3>`);
      } else if (trimmed.startsWith("## ")) {
        result.push(`<h2 class="md-h2">${trimmed.slice(3)}</h2>`);
      } else if (trimmed.startsWith("# ")) {
        result.push(`<h1 class="md-h1">${trimmed.slice(2)}</h1>`);
      } else if (trimmed === "---" || trimmed === "***") {
        result.push('<hr class="md-hr" />');
      } else if (trimmed === "") {
        result.push('<br />');
      } else {
        result.push(`<p class="md-p">${line}</p>`);
      }
    }
  }

  if (inList) result.push("</ul>");

  return result.join("");
}
