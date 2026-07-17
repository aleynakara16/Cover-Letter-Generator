import { jsPDF } from "jspdf";

export function downloadTextAsPdf(text: string, filename: string) {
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
