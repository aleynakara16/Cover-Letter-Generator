import { jsPDF } from "jspdf";

// Standard PDF Type1 Helvetica only encodes WinAnsi (Latin-1) characters cleanly.
// Characters outside U+0000..U+00FF (e.g., Turkish ğ, ş, ı, İ or Cyrillic/CJK)
// would be garbled by jsPDF's built-in Helvetica font, so we fall back to a
// clean printable document where Chrome renders full Unicode selectable text.
function hasNonLatin1(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    if (value.charCodeAt(i) > 0xff) return true;
  }
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function printUnicodePdf(text: string, title: string) {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  if (!doc) {
    iframe.remove();
    return;
  }

  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replaceAll("\n", "<br />")}</p>`)
    .join("");

  doc.open();
  doc.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      @page { margin: 20mm; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 11pt;
        line-height: 1.6;
        color: #111827;
        margin: 0;
      }
      p { margin: 0 0 12pt 0; }
    </style>
  </head>
  <body>${paragraphs}</body>
</html>`);
  doc.close();

  const cleanup = () => setTimeout(() => iframe.remove(), 1000);
  iframe.contentWindow?.addEventListener("afterprint", cleanup, { once: true });
  iframe.contentWindow?.focus();
  iframe.contentWindow?.print();
}

export function downloadTextAsPdf(text: string, filename: string) {
  if (hasNonLatin1(text)) {
    printUnicodePdf(text, filename.replace(/\.pdf$/i, ""));
    return;
  }

  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 56;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const paragraphs = text.split("\n");
  let y = margin;

  for (const paragraph of paragraphs) {
    const lines = paragraph.length
      ? doc.splitTextToSize(paragraph, maxWidth)
      : [""];

    for (const line of lines) {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    }
  }

  doc.save(filename);
}
