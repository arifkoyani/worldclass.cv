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

        // Fill white background in case PNG has transparency
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);

        // Center-crop to match CSS object-cover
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
 * Builds a valid, multi-page PDF 1.4 binary using standard Type1 Helvetica
 * fonts (plus optional passport JPEG photo) so exported resumes have 100%
 * selectable, ATS-parseable text.
 */
export function buildMinimalAtsPdfBytes(
  resume: MinimalAtsResume,
  paperSize: PaperSize = "letter",
  photo?: EmbeddedJpegPhoto | null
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
    drawTextLine(
      title.toUpperCase(),
      marginX,
      cursorY,
      9.5,
      true,
      [0.04, 0.13, 0.22]
    );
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

  // Optional top-left passport photo box
  const photoW = 66;
  const photoH = 84;
  const photoGap = 16;
  const hasEmbeddedPhoto = Boolean(photo && photo.bytes.length > 0);
  const headerTextX = hasEmbeddedPhoto ? marginX + photoW + photoGap : marginX;
  const headerTextMaxWidth = hasEmbeddedPhoto
    ? contentWidth - photoW - photoGap
    : contentWidth;

  let photoBottomY = cursorY;
  if (hasEmbeddedPhoto) {
    const photoX = marginX;
    const photoTopY = pageHeight - marginTop + 6;
    const photoY = photoTopY - photoH;
    photoBottomY = photoY;
    currentPage.hasPhoto = { x: photoX, y: photoY, w: photoW, h: photoH };
    // Subtle hairline border around passport photo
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

  // Assemble PDF binary objects
  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold, [optional 5: Image XObject]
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
  paperSize: PaperSize = "letter"
) {
  const embeddedPhoto = resume.photoDataUrl
    ? await rasterizePassportPhotoForPdf(resume.photoDataUrl)
    : null;
  const bytes = buildMinimalAtsPdfBytes(resume, paperSize, embeddedPhoto);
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
