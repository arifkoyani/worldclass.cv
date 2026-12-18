export type PaperFormatId =
  | "a4"
  | "letter"
  | "legal"
  | "executive"
  | "a5"
  | "a3"
  | "b5"
  | "tabloid"
  | "folio"
  | "a0"
  | "a1"
  | "a2"
  | "a6"
  | "b4"
  | "statement";

export type PdfOrientation = "portrait" | "landscape";

export type MarginPreset =
  | "0mm"
  | "5mm"
  | "10mm"
  | "15mm"
  | "20mm"
  | "1cm"
  | "0.5in";

export interface PdfMargins {
  top: MarginPreset;
  right: MarginPreset;
  bottom: MarginPreset;
  left: MarginPreset;
}

export interface PdfExportSettings {
  paperSize: PaperFormatId;
  orientation: PdfOrientation;
  margins: PdfMargins;
}

export interface PaperFormatSpec {
  id: PaperFormatId;
  name: string;
  mmWidth: number;
  mmHeight: number;
  mmLabel: string;
  inLabel: string;
}

export const PAPER_FORMATS: readonly PaperFormatSpec[] = [
  {
    id: "a4",
    name: "A4",
    mmWidth: 210,
    mmHeight: 297,
    mmLabel: "210 × 297 mm",
    inLabel: "8.27 × 11.69 in",
  },
  {
    id: "letter",
    name: "US Letter",
    mmWidth: 215.9,
    mmHeight: 279.4,
    mmLabel: "215.9 × 279.4 mm",
    inLabel: "8.5 × 11 in",
  },
  {
    id: "legal",
    name: "US Legal",
    mmWidth: 215.9,
    mmHeight: 355.6,
    mmLabel: "215.9 × 355.6 mm",
    inLabel: "8.5 × 14 in",
  },
  {
    id: "executive",
    name: "Executive",
    mmWidth: 184.15,
    mmHeight: 266.7,
    mmLabel: "184.15 × 266.7 mm",
    inLabel: "7.25 × 10.5 in",
  },
  {
    id: "a5",
    name: "A5",
    mmWidth: 148,
    mmHeight: 210,
    mmLabel: "148 × 210 mm",
    inLabel: "5.83 × 8.27 in",
  },
  {
    id: "a3",
    name: "A3",
    mmWidth: 297,
    mmHeight: 420,
    mmLabel: "297 × 420 mm",
    inLabel: "11.69 × 16.54 in",
  },
  {
    id: "b5",
    name: "B5 (ISO)",
    mmWidth: 176,
    mmHeight: 250,
    mmLabel: "176 × 250 mm",
    inLabel: "6.93 × 9.84 in",
  },
  {
    id: "tabloid",
    name: "Tabloid / Ledger",
    mmWidth: 279.4,
    mmHeight: 431.8,
    mmLabel: "279.4 × 431.8 mm",
    inLabel: "11 × 17 in",
  },
  {
    id: "folio",
    name: "Folio / Foolscap",
    mmWidth: 215.9,
    mmHeight: 330.2,
    mmLabel: "215.9 × 330.2 mm",
    inLabel: "8.5 × 13 in",
  },
  {
    id: "a0",
    name: "A0",
    mmWidth: 841,
    mmHeight: 1189,
    mmLabel: "841 × 1189 mm",
    inLabel: "33.11 × 46.81 in",
  },
  {
    id: "a1",
    name: "A1",
    mmWidth: 594,
    mmHeight: 841,
    mmLabel: "594 × 841 mm",
    inLabel: "23.39 × 33.11 in",
  },
  {
    id: "a2",
    name: "A2",
    mmWidth: 420,
    mmHeight: 594,
    mmLabel: "420 × 594 mm",
    inLabel: "16.54 × 23.39 in",
  },
  {
    id: "a6",
    name: "A6",
    mmWidth: 105,
    mmHeight: 148,
    mmLabel: "105 × 148 mm",
    inLabel: "4.13 × 5.83 in",
  },
  {
    id: "b4",
    name: "B4 (ISO)",
    mmWidth: 250,
    mmHeight: 353,
    mmLabel: "250 × 353 mm",
    inLabel: "9.84 × 13.90 in",
  },
  {
    id: "statement",
    name: "Statement / Half Letter",
    mmWidth: 139.7,
    mmHeight: 215.9,
    mmLabel: "139.7 × 215.9 mm",
    inLabel: "5.5 × 8.5 in",
  },
];

export const MARGIN_OPTIONS: readonly MarginPreset[] = [
  "0mm",
  "5mm",
  "10mm",
  "15mm",
  "20mm",
  "1cm",
  "0.5in",
];

export const DEFAULT_PDF_SETTINGS: PdfExportSettings = {
  paperSize: "a4",
  orientation: "portrait",
  margins: {
    top: "5mm",
    right: "5mm",
    bottom: "0mm",
    left: "5mm",
  },
};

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
  photoDataUrl: string;
  summary: string;
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  skills: SkillGroup[];
}

export interface EmbeddedJpegPhoto {
  bytes: Uint8Array;
  width: number;
  height: number;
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
  hasPhoto?: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

const MM_TO_PT = 72 / 25.4;

const MARGIN_TO_PT: Record<MarginPreset, number> = {
  "0mm": 0,
  "5mm": 5 * MM_TO_PT,
  "10mm": 10 * MM_TO_PT,
  "15mm": 15 * MM_TO_PT,
  "20mm": 20 * MM_TO_PT,
  "1cm": 10 * MM_TO_PT,
  "0.5in": 36,
};

export function getPaperFormat(id: PaperFormatId): PaperFormatSpec {
  return PAPER_FORMATS.find((f) => f.id === id) ?? PAPER_FORMATS[0];
}

export function getPageDimensionsMm(
  paperSize: PaperFormatId,
  orientation: PdfOrientation
): { widthMm: number; heightMm: number } {
  const spec = getPaperFormat(paperSize);
  return orientation === "landscape"
    ? { widthMm: spec.mmHeight, heightMm: spec.mmWidth }
    : { widthMm: spec.mmWidth, heightMm: spec.mmHeight };
}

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

function estimateTextWidth(
  text: string,
  fontSize: number,
  bold = false
): number {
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

  const safeWidth = Math.max(40, maxWidth);
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, bold) <= safeWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (estimateTextWidth(word, fontSize, bold) > safeWidth) {
        let slice = "";
        for (const ch of word) {
          if (estimateTextWidth(slice + ch, fontSize, bold) <= safeWidth) {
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
 * Converts a PNG or JPG data URL into a cropped passport-aspect (35:45) JPEG
 * byte payload using an offscreen browser canvas so both PNG and JPG uploads
 * embed cleanly as PDF /DCTDecode image objects.
 */
export async function rasterizePassportPhotoForPdf(
  dataUrl: string
): Promise<EmbeddedJpegPhoto | null> {
  if (!dataUrl || typeof document === "undefined") return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const targetW = 280;
        const targetH = 360;
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);

        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const base64 = jpegDataUrl.split(",")[1];
        if (!base64) {
          resolve(null);
          return;
        }

        const binary = window.atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        resolve({ bytes, width: targetW, height: targetH });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/**
 * Builds a valid, multi-page PDF 1.4 binary using the exact paper format,
 * portrait/landscape orientation, and top/right/bottom/left margins.
 */
export function buildMinimalAtsPdfBytes(
  resume: MinimalAtsResume,
  settings: PdfExportSettings = DEFAULT_PDF_SETTINGS,
  photo?: EmbeddedJpegPhoto | null
): Uint8Array {
  const { widthMm, heightMm } = getPageDimensionsMm(
    settings.paperSize,
    settings.orientation
  );
  const pageWidth = Number((widthMm * MM_TO_PT).toFixed(2));
  const pageHeight = Number((heightMm * MM_TO_PT).toFixed(2));

  const marginTop = MARGIN_TO_PT[settings.margins.top];
  const marginRight = MARGIN_TO_PT[settings.margins.right];
  const marginBottom = MARGIN_TO_PT[settings.margins.bottom];
  const marginLeft = MARGIN_TO_PT[settings.margins.left];

  // Keep a small safe visual padding fallback only if margins would invert page bounds
  const contentWidth = Math.max(80, pageWidth - marginLeft - marginRight);
  const topBaselineOffset = 18;
  const bottomBoundary = Math.min(pageHeight - 40, marginBottom);

  const pages: PdfPageContent[] = [{ runs: [], lines: [] }];
  let currentPage = pages[0];
  let cursorY = pageHeight - marginTop - topBaselineOffset;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < bottomBoundary) {
      currentPage = { runs: [], lines: [] };
      pages.push(currentPage);
      cursorY = pageHeight - marginTop - topBaselineOffset;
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

  const drawSplitHeaderRow = (
    leftText: string,
    rightText: string,
    leftSize: number,
    rightSize: number,
    leftBold = true
  ) => {
    const cleanLeft = sanitizePdfText(leftText);
    const cleanRight = sanitizePdfText(rightText);
    const rightWidth = cleanRight
      ? estimateTextWidth(cleanRight, rightSize, false)
      : 0;
    const leftWidth = cleanLeft
      ? estimateTextWidth(cleanLeft, leftSize, leftBold)
      : 0;

    if (
      cleanLeft &&
      cleanRight &&
      leftWidth + rightWidth + 14 <= contentWidth
    ) {
      drawTextLine(cleanLeft, marginLeft, cursorY, leftSize, leftBold);
      drawTextLine(
        cleanRight,
        pageWidth - marginRight - rightWidth,
        cursorY,
        rightSize,
        false,
        [0.33, 0.37, 0.45]
      );
      cursorY -= 13;
      return;
    }

    if (cleanLeft) {
      const leftLines = wrapText(cleanLeft, contentWidth, leftSize, leftBold);
      for (const line of leftLines) {
        ensureSpace(13);
        drawTextLine(line, marginLeft, cursorY, leftSize, leftBold);
        cursorY -= 13;
      }
    }
    if (cleanRight) {
      const rightLines = wrapText(cleanRight, contentWidth, rightSize, false);
      for (const line of rightLines) {
        ensureSpace(12);
        drawTextLine(
          line,
          marginLeft,
          cursorY,
          rightSize,
          false,
          [0.33, 0.37, 0.45]
        );
        cursorY -= 12;
      }
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(28);
    cursorY -= 6;
    drawTextLine(
      title.toUpperCase(),
      marginLeft,
      cursorY,
      9.5,
      true,
      [0.04, 0.13, 0.22]
    );
    cursorY -= 4;
    currentPage.lines.push({
      x1: marginLeft,
      y1: cursorY,
      x2: pageWidth - marginRight,
      y2: cursorY,
      width: 0.75,
      color: [0.78, 0.82, 0.87],
    });
    cursorY -= 13;
  };

  // Optional top-left passport photo box
  const photoW = 66;
  const photoH = 84;
  const photoGap = 16;
  const hasEmbeddedPhoto = Boolean(photo && photo.bytes.length > 0);
  const headerTextX = hasEmbeddedPhoto ? marginLeft + photoW + photoGap : marginLeft;
  const headerTextMaxWidth = hasEmbeddedPhoto
    ? Math.max(60, contentWidth - photoW - photoGap)
    : contentWidth;

  let photoBottomY = cursorY;
  if (hasEmbeddedPhoto) {
    const photoX = marginLeft;
    const photoTopY = pageHeight - marginTop;
    const photoY = photoTopY - photoH;
    photoBottomY = photoY;
    currentPage.hasPhoto = { x: photoX, y: photoY, w: photoW, h: photoH };
    currentPage.lines.push(
      {
        x1: photoX,
        y1: photoY,
        x2: photoX + photoW,
        y2: photoY,
        width: 0.75,
        color: [0.78, 0.82, 0.87],
      },
      {
        x1: photoX,
        y1: photoTopY,
        x2: photoX + photoW,
        y2: photoTopY,
        width: 0.75,
        color: [0.78, 0.82, 0.87],
      },
      {
        x1: photoX,
        y1: photoY,
        x2: photoX,
        y2: photoTopY,
        width: 0.75,
        color: [0.78, 0.82, 0.87],
      },
      {
        x1: photoX + photoW,
        y1: photoY,
        x2: photoX + photoW,
        y2: photoTopY,
        width: 0.75,
        color: [0.78, 0.82, 0.87],
      }
    );
  }

  // Header: Name + Title + Contact Line
  const fullName = sanitizePdfText(resume.fullName) || "Your Name";
  const nameLines = wrapText(fullName, headerTextMaxWidth, 20, true);
  for (const line of nameLines) {
    drawTextLine(line, headerTextX, cursorY, 20, true, [0.04, 0.13, 0.22]);
    cursorY -= 20;
  }
  if (nameLines.length === 0) cursorY -= 16;

  if (resume.title.trim()) {
    const titleLines = wrapText(resume.title, headerTextMaxWidth, 11, true);
    for (const line of titleLines) {
      drawTextLine(line, headerTextX, cursorY, 11, true, [0.15, 0.24, 0.34]);
      cursorY -= 14;
    }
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
    const contactLines = wrapText(
      contactParts.join("  |  "),
      headerTextMaxWidth,
      9
    );
    for (const line of contactLines) {
      ensureSpace(12);
      drawTextLine(line, headerTextX, cursorY, 9, false, [0.33, 0.37, 0.45]);
      cursorY -= 12;
    }
  }

  if (hasEmbeddedPhoto) {
    cursorY = Math.min(cursorY, photoBottomY - 12);
  } else {
    cursorY -= 4;
  }

  // Summary
  if (resume.summary.trim()) {
    drawSectionHeading("Summary");
    const summaryLines = wrapText(resume.summary, contentWidth, 9.8);
    for (const line of summaryLines) {
      ensureSpace(13);
      drawTextLine(line, marginLeft, cursorY, 9.8);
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

      drawSplitHeaderRow(roleHeading, rightMeta, 10.2, 9, true);

      for (const bullet of item.bullets) {
        if (!bullet.trim()) continue;
        const wrapped = wrapText(bullet, contentWidth - 14, 9.5);
        wrapped.forEach((line, idx) => {
          ensureSpace(12.5);
          if (idx === 0) {
            drawTextLine("-", marginLeft + 3, cursorY, 9.5, true);
          }
          drawTextLine(line, marginLeft + 14, cursorY, 9.5);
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
      drawSplitHeaderRow(leftTitle, proj.link, 10, 8.8, true);

      const descLines = wrapText(proj.description, contentWidth, 9.5);
      for (const line of descLines) {
        ensureSpace(12.5);
        drawTextLine(line, marginLeft, cursorY, 9.5);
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
          drawTextLine(prefix, marginLeft, cursorY, 9.5, true);
          const prefixWidth = estimateTextWidth(prefix, 9.5, true);
          if (rest) {
            drawTextLine(rest, marginLeft + prefixWidth, cursorY, 9.5, false);
          }
        } else {
          drawTextLine(line, marginLeft, cursorY, 9.5, false);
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

      drawSplitHeaderRow(degreeLine, rightMeta, 10, 9, true);

      if (ed.details.trim()) {
        const detailLines = wrapText(ed.details, contentWidth, 9.2);
        for (const line of detailLines) {
          ensureSpace(12);
          drawTextLine(line, marginLeft, cursorY, 9.2, false, [0.33, 0.37, 0.45]);
          cursorY -= 12;
        }
      }
      cursorY -= 4;
    }
  }

  // Assemble PDF binary objects
  const encoder = new TextEncoder();
  const objectBytesList: Uint8Array[] = [];
  const baseObjCount = photo ? 5 : 4;
  const imageObjId = photo ? 5 : null;

  objectBytesList.push(
    encoder.encode("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
  );

  const pageRefs = pages
    .map((_, index) => `${baseObjCount + 2 + index * 2} 0 R`)
    .join(" ");
  objectBytesList.push(
    encoder.encode(
      `2 0 obj\n<< /Type /Pages /Kids [ ${pageRefs} ] /Count ${pages.length} >>\nendobj\n`
    )
  );
  objectBytesList.push(
    encoder.encode(
      "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    )
  );
  objectBytesList.push(
    encoder.encode(
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"
    )
  );

  if (photo && imageObjId) {
    const imgHeader = encoder.encode(
      `${imageObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${photo.width} /Height ${photo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${photo.bytes.length} >>\nstream\n`
    );
    const imgFooter = encoder.encode("\nendstream\nendobj\n");
    const combined = new Uint8Array(
      imgHeader.length + photo.bytes.length + imgFooter.length
    );
    combined.set(imgHeader, 0);
    combined.set(photo.bytes, imgHeader.length);
    combined.set(imgFooter, imgHeader.length + photo.bytes.length);
    objectBytesList.push(combined);
  }

  pages.forEach((page, index) => {
    const contentId = baseObjCount + 1 + index * 2;
    const pageId = baseObjCount + 2 + index * 2;

    const ops: string[] = [];
    if (page.hasPhoto && imageObjId) {
      const { x, y, w, h } = page.hasPhoto;
      ops.push(
        `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im1 Do Q`
      );
    }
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
    const xObjectDict =
      page.hasPhoto && imageObjId ? ` /XObject << /Im1 ${imageObjId} 0 R >>` : "";

    objectBytesList.push(
      encoder.encode(
        `${contentId} 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`
      )
    );
    objectBytesList.push(
      encoder.encode(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObjectDict} >> /Contents ${contentId} 0 R >>\nendobj\n`
      )
    );
  });

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  pushBytes(encoder.encode("%PDF-1.4\n"));
  for (const objBytes of objectBytesList) {
    offsets.push(byteLength);
    pushBytes(objBytes);
  }

  const xrefStart = byteLength;
  pushBytes(encoder.encode(`xref\n0 ${objectBytesList.length + 1}\n`));
  pushBytes(encoder.encode("0000000000 65535 f \n"));
  for (let i = 1; i < offsets.length; i++) {
    pushBytes(
      encoder.encode(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`)
    );
  }

  pushBytes(
    encoder.encode(
      `trailer\n<< /Size ${objectBytesList.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
    )
  );

  const output = new Uint8Array(byteLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

export async function downloadMinimalAtsPdf(
  resume: MinimalAtsResume,
  settings: PdfExportSettings = DEFAULT_PDF_SETTINGS
) {
  const embeddedPhoto = resume.photoDataUrl
    ? await rasterizePassportPhotoForPdf(resume.photoDataUrl)
    : null;
  const bytes = buildMinimalAtsPdfBytes(resume, settings, embeddedPhoto);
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
  anchor.download = `${safeSlug}-${settings.paperSize}-${settings.orientation}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
