/**
 * Lightweight, zero-dependency PDF generator for Demo Mode documents.
 * Generates valid PDF 1.4 files with branded navy/gold styling and accurate xref offsets.
 */

function escapePdf(text: string) {
  return text
    .replace(/—/g, "-")
    .replace(/–/g, "-")
    .replace(/•/g, "-")
    .replace(/’|‘/g, "'")
    .replace(/“|”/g, '"')
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

export interface PdfContentInput {
  title: string;
  subtitle?: string;
  metaLines: string[];
  sections: { heading: string; body: string }[];
  disclaimer?: string;
}

export function generateBrandedPdf(input: PdfContentInput): Buffer {
  const W = 595.28;
  const H = 841.89;
  const marginX = 54;
  const lines: string[] = [];

  // Background & header bar
  lines.push("1 1 1 rg 0 0 595.28 841.89 re f");
  lines.push("0.031 0.059 0.118 rg 0 700 595.28 141.89 re f");
  lines.push("0.929 0.69 0.29 rg 0 697 595.28 3 re f");

  const drawText = (
    font: "F1" | "F2",
    size: number,
    x: number,
    y: number,
    text: string,
    color = "0.09 0.12 0.19"
  ) => {
    lines.push(`${color} rg BT /${font} ${size} Tf ${x} ${y} Td (${escapePdf(text)}) Tj ET`);
  };

  drawText("F2", 19, marginX, 786, "Property", "0.93 0.69 0.29");
  drawText("F2", 19, marginX + 92, 786, "Yield", "1 1 1");
  drawText("F1", 9, marginX + 162, 787, "INVESTOR DOCUMENT VAULT - DEMO MODE", "0.72 0.77 0.86");

  const titleWords = input.title.split(/\s+/);
  let y = 754;
  let curLine = "";
  for (const word of titleWords) {
    if ((curLine + " " + word).trim().length > 46) {
      drawText("F2", 17, marginX, y, curLine.trim(), "1 1 1");
      y -= 22;
      curLine = word;
    } else {
      curLine = (curLine + " " + word).trim();
    }
  }
  if (curLine) drawText("F2", 17, marginX, y, curLine, "1 1 1");

  if (input.subtitle) {
    drawText("F1", 10, marginX, y - 20, input.subtitle.slice(0, 88), "0.85 0.88 0.94");
  }

  let cy = 656;
  for (const meta of input.metaLines.slice(0, 4)) {
    drawText("F1", 9.5, marginX, cy, meta.slice(0, 92), "0.35 0.39 0.46");
    cy -= 15;
  }

  cy -= 16;
  lines.push(`0.89 0.91 0.94 RG 1 w ${marginX} ${cy} m ${W - marginX} ${cy} l S`);
  cy -= 26;

  for (const section of input.sections.slice(0, 8)) {
    if (cy < 120) break;
    drawText("F2", 12, marginX, cy, section.heading, "0.03 0.06 0.12");
    cy -= 19;
    const rawLines = section.body.split(/\n+/);
    for (const raw of rawLines) {
      const words = raw.split(/\s+/);
      let line = "";
      for (const w of words) {
        if ((line + " " + w).trim().length > 88) {
          if (cy < 105) break;
          drawText("F1", 10, marginX, cy, line.trim(), "0.23 0.26 0.33");
          cy -= 15;
          line = w;
        } else {
          line = (line + " " + w).trim();
        }
      }
      if (line && cy >= 105) {
        drawText("F1", 10, marginX, cy, line.trim(), "0.23 0.26 0.33");
        cy -= 15;
      }
    }
    cy -= 14;
  }

  // Footer
  lines.push("0.93 0.69 0.29 rg 50 66 495 1.5 re f");
  drawText(
    "F1",
    8.5,
    marginX,
    48,
    (input.disclaimer ||
      "This document is generated in PropertyYield Demo Mode for educational purposes. No real securities, properties or funds are involved."
    ).slice(0, 115),
    "0.4 0.44 0.52"
  );

  const contentStream = lines.join("\n");

  const objs: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${Buffer.byteLength(contentStream, "utf8")} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
