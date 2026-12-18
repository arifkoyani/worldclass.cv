export type PaperSize = "letter" | "a4";

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface EducationEntry {
  id: string;
  degree: string;
  school: string;
  location: string;
  period: string;
  details: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  tech: string;
  link: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string;
}

export interface MinimalAtsResume {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  summary: string;
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  skills: SkillGroup[];
}

interface TextRun {
  text: string;
  bold?: boolean;
  size: number;
  x: number;
  y: number;
  color?: [number, number, number];
}

interface RuleLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  color: [number, number, number];
}

interface PdfPageContent {
  runs: TextRun[];
  lines: RuleLine[];
}

const PAGE_DIMENSIONS: Record<PaperSize, { width: number; height: number }> = {
  letter: { width: 612, height: 792 },
  a4: { width: 595.28, height: 841.89 },
};

/**
 * Normalizes Unicode punctuation to PDF WinAnsi-safe ASCII so standard Type1
 * Helvetica fonts render reliably across every PDF viewer and ATS parser.
 */
function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function estimateTextWidth(text: string, fontSize: number, bold = false): number {
  const factor = bold ? 0.54 : 0.5;
  return text.length * fontSize * factor;
}

function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  bold = false
): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];

  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, bold) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (estimateTextWidth(word, fontSize, bold) > maxWidth) {
        // Hard-break long unbroken URLs/tokens cleanly
        let slice = "";
        for (const ch of word) {
          if (estimateTextWidth(slice + ch, fontSize, bold) <= maxWidth) {
            slice += ch;
          } else {
            if (slice) lines.push(slice);
            slice = ch;
          }
        }
        current = slice;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Builds a valid, multi-page PDF 1.4 binary using standard Type1 Helvetica
 * fonts so exported resumes have 100% selectable, ATS-parseable text.
 */
export function buildMinimalAtsPdfBytes(
  resume: MinimalAtsResume,
  paperSize: PaperSize = "letter"
): Uint8Array {
  const { width: pageWidth, height: pageHeight } = PAGE_DIMENSIONS[paperSize];
  const marginX = 44;
  const marginTop = 44;
  const marginBottom = 42;
  const contentWidth = pageWidth - marginX * 2;

  const pages: PdfPageContent[] = [{ runs: [], lines: [] }];
  let currentPage = pages[0];
  let cursorY = pageHeight - marginTop;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < marginBottom) {
      currentPage = { runs: [], lines: [] };
      pages.push(currentPage);
      cursorY = pageHeight - marginTop;
    }
  };

  const drawTextLine = (
    text: string,
    x: number,
    y: number,
    size: number,
    bold = false,
    color: [number, number, number] = [0.07, 0.09, 0.15]
  ) => {
    const clean = sanitizePdfText(text);
    if (!clean) return;
    currentPage.runs.push({ text: clean, x, y, size, bold, color });
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(28);
    cursorY -= 6;
    drawTextLine(title.toUpperCase(), marginX, cursorY, 9.5, true, [0.04, 0.13, 0.22]);
    cursorY -= 4;
    currentPage.lines.push({
      x1: marginX,
      y1: cursorY,
      x2: pageWidth - marginX,
      y2: cursorY,
      width: 0.75,
      color: [0.78, 0.82, 0.87],
    });
    cursorY -= 13;
  };

  // Header: Name + Title + Contact Line
  const fullName = sanitizePdfText(resume.fullName) || "Your Name";
  drawTextLine(fullName, marginX, cursorY, 20, true, [0.04, 0.13, 0.22]);
  cursorY -= 16;

  if (resume.title.trim()) {
    drawTextLine(resume.title, marginX, cursorY, 11, true, [0.15, 0.24, 0.34]);
    cursorY -= 14;
  }

  const contactParts = [
    resume.location,
    resume.email,
    resume.phone,
    resume.linkedin,
    resume.website,
  ]
    .map(sanitizePdfText)
    .filter(Boolean);

  if (contactParts.length > 0) {
    const contactLines = wrapText(contactParts.join("  |  "), contentWidth, 9);
    for (const line of contactLines) {
      ensureSpace(12);
      drawTextLine(line, marginX, cursorY, 9, false, [0.33, 0.37, 0.45]);
      cursorY -= 12;
    }
  }

  cursorY -= 4;

  // Summary
  if (resume.summary.trim()) {
    drawSectionHeading("Summary");
    const summaryLines = wrapText(resume.summary, contentWidth, 9.8);
    for (const line of summaryLines) {
      ensureSpace(13);
      drawTextLine(line, marginX, cursorY, 9.8);
      cursorY -= 13;
    }
    cursorY -= 4;
  }

  // Experience
  const validExp = resume.experience.filter(
    (e) => e.role.trim() || e.company.trim() || e.bullets.some((b) => b.trim())
  );
  if (validExp.length > 0) {
    drawSectionHeading("Experience");
    for (const item of validExp) {
      ensureSpace(32);
      const roleHeading = [item.role, item.company]
        .map(sanitizePdfText)
        .filter(Boolean)
        .join(" - ");
      const rightMeta = [item.location, item.period]
        .map(sanitizePdfText)
        .filter(Boolean)
        .join(" | ");

      if (roleHeading) {
        drawTextLine(roleHeading, marginX, cursorY, 10.2, true);
      }
      if (rightMeta) {
        const metaWidth = estimateTextWidth(rightMeta, 9, false);
        drawTextLine(
          rightMeta,
          Math.max(marginX + 200, pageWidth - marginX - metaWidth),
          cursorY,
          9,
          false,
          [0.33, 0.37, 0.45]
        );
      }
      cursorY -= 13;

      for (const bullet of item.bullets) {
        if (!bullet.trim()) continue;
        const wrapped = wrapText(bullet, contentWidth - 14, 9.5);
        wrapped.forEach((line, idx) => {
          ensureSpace(12.5);
          if (idx === 0) {
            drawTextLine("-", marginX + 3, cursorY, 9.5, true);
          }
          drawTextLine(line, marginX + 14, cursorY, 9.5);
          cursorY -= 12.5;
        });
      }
      cursorY -= 5;
    }
  }

  // Projects
  const validProjects = resume.projects.filter(
    (p) => p.name.trim() || p.description.trim()
  );
  if (validProjects.length > 0) {
    drawSectionHeading("Projects");
    for (const proj of validProjects) {
      ensureSpace(24);
      const leftTitle = [proj.name, proj.tech]
        .map(sanitizePdfText)
        .filter(Boolean)
        .join(" | ");
      if (leftTitle) {
        drawTextLine(leftTitle, marginX, cursorY, 10, true);
      }
      if (proj.link.trim()) {
        const cleanLink = sanitizePdfText(proj.link);
        const linkWidth = estimateTextWidth(cleanLink, 8.8, false);
        drawTextLine(
          cleanLink,
          Math.max(marginX + 200, pageWidth - marginX - linkWidth),
          cursorY,
          8.8,
          false,
          [0.33, 0.37, 0.45]
        );
      }
      cursorY -= 12.5;

      const descLines = wrapText(proj.description, contentWidth, 9.5);
      for (const line of descLines) {
        ensureSpace(12.5);
        drawTextLine(line, marginX, cursorY, 9.5);
        cursorY -= 12.5;
      }
      cursorY -= 4;
    }
  }

  // Skills
  const validSkills = resume.skills.filter(
    (s) => s.label.trim() || s.items.trim()
  );
  if (validSkills.length > 0) {
    drawSectionHeading("Skills");
    for (const group of validSkills) {
      const label = sanitizePdfText(group.label);
      const items = sanitizePdfText(group.items);
      const combined = label ? `${label}: ${items}` : items;
      const lines = wrapText(combined, contentWidth, 9.5);
      lines.forEach((line, idx) => {
        ensureSpace(12.5);
        if (idx === 0 && label && line.startsWith(`${label}:`)) {
          const prefix = `${label}: `;
          const rest = line.slice(prefix.length);
          drawTextLine(prefix, marginX, cursorY, 9.5, true);
          const prefixWidth = estimateTextWidth(prefix, 9.5, true);
          if (rest) {
            drawTextLine(rest, marginX + prefixWidth, cursorY, 9.5, false);
          }
        } else {
          drawTextLine(line, marginX, cursorY, 9.5, false);
        }
        cursorY -= 12.5;
      });
    }
    cursorY -= 4;
  }

  // Education
  const validEdu = resume.education.filter(
    (ed) => ed.degree.trim() || ed.school.trim()
  );
  if (validEdu.length > 0) {
    drawSectionHeading("Education");
    for (const ed of validEdu) {
      ensureSpace(24);
      const degreeLine = [ed.degree, ed.school]
        .map(sanitizePdfText)
        .filter(Boolean)
        .join(" - ");
      const rightMeta = [ed.location, ed.period]
        .map(sanitizePdfText)
        .filter(Boolean)
        .join(" | ");

      if (degreeLine) {
        drawTextLine(degreeLine, marginX, cursorY, 10, true);
      }
      if (rightMeta) {
        const metaWidth = estimateTextWidth(rightMeta, 9, false);
        drawTextLine(
          rightMeta,
          Math.max(marginX + 200, pageWidth - marginX - metaWidth),
          cursorY,
          9,
          false,
          [0.33, 0.37, 0.45]
        );
      }
      cursorY -= 12.5;

      if (ed.details.trim()) {
        const detailLines = wrapText(ed.details, contentWidth, 9.2);
        for (const line of detailLines) {
          ensureSpace(12);
          drawTextLine(line, marginX, cursorY, 9.2, false, [0.33, 0.37, 0.45]);
          cursorY -= 12;
        }
      }
      cursorY -= 4;
    }
  }

  // Assemble PDF objects
  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold
  // Then for each page i: content stream (5 + i*2), page object (6 + i*2)
  const objects: string[] = [];
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const pageRefs = pages
    .map((_, index) => `${6 + index * 2} 0 R`)
    .join(" ");
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [ ${pageRefs} ] /Count ${pages.length} >>\nendobj\n`
  );
  objects.push(
    "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
  );
  objects.push(
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"
  );

  pages.forEach((page, index) => {
    const contentId = 5 + index * 2;
    const pageId = 6 + index * 2;

    const ops: string[] = [];
    for (const line of page.lines) {
      const [r, g, b] = line.color;
      ops.push(
        `${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} RG ${line.width.toFixed(2)} w ${line.x1.toFixed(2)} ${line.y1.toFixed(2)} m ${line.x2.toFixed(2)} ${line.y2.toFixed(2)} l S`
      );
    }
    for (const run of page.runs) {
      const [r, g, b] = run.color ?? [0.07, 0.09, 0.15];
      const fontKey = run.bold ? "/F2" : "/F1";
      ops.push(
        `BT ${fontKey} ${run.size.toFixed(2)} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${run.x.toFixed(2)} ${run.y.toFixed(2)} Tm (${escapePdfString(run.text)}) Tj ET`
      );
    }

    const streamBody = ops.join("\n");
    objects.push(
      `${contentId} 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`
    );
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
  });

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushStr = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  pushStr("%PDF-1.4\n");
  for (const obj of objects) {
    offsets.push(byteLength);
    pushStr(obj);
  }

  const xrefStart = byteLength;
  pushStr(`xref\n0 ${objects.length + 1}\n`);
  pushStr("0000000000 65535 f \n");
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  const output = new Uint8Array(byteLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

export function downloadMinimalAtsPdf(
  resume: MinimalAtsResume,
  paperSize: PaperSize = "letter"
) {
  const bytes = buildMinimalAtsPdfBytes(resume, paperSize);
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  const blob = new Blob([buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  const safeSlug =
    sanitizePdfText(resume.fullName || "Resume")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "resume";

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${safeSlug}-minimal-ats.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
