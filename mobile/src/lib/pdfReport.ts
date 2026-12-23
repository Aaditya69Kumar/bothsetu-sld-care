import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { ScreeningReport } from '../store/useStore';
import {
  AREA_METADATA,
  SCREENING_KIT_INTRO,
  ScreeningArea,
  formatSummaryLine,
  getResultLevel,
} from './screeningKit';

const PAGE_WIDTH = 595.28; // A4 width in pt
const PAGE_HEIGHT = 841.89; // A4 height in pt
const MARGIN_X = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const BOTTOM_LIMIT = PAGE_HEIGHT - 48;

type FontKey = 'F1' | 'F2';

const CHAR_WIDTHS: Record<string, number> = {
  ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
  '@': 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
  I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722,
  S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, '[': 278,
  '\\': 278, ']': 278, '^': 469, _: 556, '`': 333, a: 556, b: 556, c: 500,
  d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833,
  n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722,
  x: 500, y: 500, z: 500, '{': 334, '|': 260, '}': 334, '~': 584,
};

const WINANSI_MAP: Record<number, number> = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
  0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
  0x017E: 0x9E, 0x0178: 0x9F,
};

function getScoreForArea(report: ScreeningReport, area: ScreeningArea): number | null {
  if (area === 'dyslexia') return report.dyslexia_score;
  if (area === 'dysgraphia') return report.dysgraphia_score;
  return report.dyscalculia_score;
}

function escapeHtml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeToWinAnsiBytes(text: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x20 && code <= 0xff) {
      bytes.push(code);
    } else if (WINANSI_MAP[code] !== undefined) {
      bytes.push(WINANSI_MAP[code]);
    } else if (code === 0x2212) {
      bytes.push(0x2d);
    } else if (code === 0x00a0) {
      bytes.push(0x20);
    } else {
      bytes.push(0x3f);
    }
  }
  return bytes;
}

function encodePdfLiteral(text: string): string {
  const bytes = normalizeToWinAnsiBytes(text);
  let out = '(';
  for (const b of bytes) {
    if (b === 0x28 || b === 0x29 || b === 0x5c) {
      out += '\\' + String.fromCharCode(b);
    } else if (b < 0x20 || b > 0x7e) {
      out += '\\' + b.toString(8).padStart(3, '0');
    } else {
      out += String.fromCharCode(b);
    }
  }
  out += ')';
  return out;
}

function measureTextWidth(text: string, fontSize: number, bold = false): number {
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\u2014' || ch === '\u2013') {
      units += ch === '\u2014' ? 1000 : 556;
    } else if (ch === '\u2022') {
      units += 350;
    } else {
      units += CHAR_WIDTHS[ch] ?? 556;
    }
  }
  return (units / 1000) * fontSize * (bold ? 1.05 : 1.0);
}

function wrapText(text: string, maxWidth: number, fontSize: number, bold = false): string[] {
  const normalized = (text || '').replace(/\r\n/g, '\n');
  const paragraphs = normalized.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (measureTextWidth(candidate, fontSize, bold) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function fmtNum(n: number): string {
  return Number(n.toFixed(3)).toString();
}

class PdfDocBuilder {
  private pages: string[] = [''];
  private currentPageIdx = 0;
  public y = 42;

  private append(cmd: string) {
    this.pages[this.currentPageIdx] += cmd + '\n';
  }

  public ensureSpace(neededHeight: number) {
    if (this.y + neededHeight > BOTTOM_LIMIT) {
      this.pages.push('');
      this.currentPageIdx = this.pages.length - 1;
      this.y = 44;
    }
  }

  public drawRect(
    x: number,
    topY: number,
    w: number,
    h: number,
    fillHex?: string,
    strokeHex?: string,
    lineWidth = 0.75
  ) {
    const pdfY = PAGE_HEIGHT - topY - h;
    if (fillHex) {
      const [r, g, b] = hexToRgbNorm(fillHex);
      this.append(`${fmtNum(r)} ${fmtNum(g)} ${fmtNum(b)} rg`);
    }
    if (strokeHex) {
      const [r, g, b] = hexToRgbNorm(strokeHex);
      this.append(`${fmtNum(lineWidth)} w ${fmtNum(r)} ${fmtNum(g)} ${fmtNum(b)} RG`);
    }
    const op = fillHex && strokeHex ? 'B' : fillHex ? 'f' : 'S';
    this.append(`${fmtNum(x)} ${fmtNum(pdfY)} ${fmtNum(w)} ${fmtNum(h)} re ${op}`);
  }

  public drawLine(
    x1: number,
    topY1: number,
    x2: number,
    topY2: number,
    strokeHex: string,
    width = 0.75
  ) {
    const [r, g, b] = hexToRgbNorm(strokeHex);
    const y1 = PAGE_HEIGHT - topY1;
    const y2 = PAGE_HEIGHT - topY2;
    this.append(
      `${fmtNum(width)} w ${fmtNum(r)} ${fmtNum(g)} ${fmtNum(b)} RG ${fmtNum(x1)} ${fmtNum(y1)} m ${fmtNum(x2)} ${fmtNum(y2)} l S`
    );
  }

  public drawText(
    text: string,
    x: number,
    topY: number,
    options: { size?: number; bold?: boolean; color?: string; alignRightAt?: number } = {}
  ) {
    const size = options.size ?? 10;
    const bold = options.bold ?? false;
    const color = options.color ?? '#1F2937';
    const font: FontKey = bold ? 'F2' : 'F1';
    const [r, g, b] = hexToRgbNorm(color);
    let drawX = x;
    if (options.alignRightAt !== undefined) {
      drawX = options.alignRightAt - measureTextWidth(text, size, bold);
    }
    const baselineY = PAGE_HEIGHT - (topY + size * 0.8);
    this.append(
      `BT /${font} ${fmtNum(size)} Tf ${fmtNum(r)} ${fmtNum(g)} ${fmtNum(b)} rg ${fmtNum(drawX)} ${fmtNum(baselineY)} Td ${encodePdfLiteral(text)} Tj ET`
    );
  }

  public drawSectionTitle(title: string) {
    this.ensureSpace(24);
    this.drawText(title.toUpperCase(), MARGIN_X, this.y, {
      size: 9.5,
      bold: true,
      color: '#2D5A43',
    });
    this.y += 13;
    this.drawLine(MARGIN_X, this.y, PAGE_WIDTH - MARGIN_X, this.y, '#DCE5D9', 0.8);
    this.y += 8;
  }

  public buildPdfBytes(): Uint8Array {
    const totalPages = this.pages.length;
    for (let i = 0; i < totalPages; i++) {
      this.currentPageIdx = i;
      this.drawLine(MARGIN_X, PAGE_HEIGHT - 42, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 42, '#E5EAE3', 0.6);
      this.drawText('Bodh Setu • Screening Report (Not a clinical diagnosis)', MARGIN_X, PAGE_HEIGHT - 34, {
        size: 8.5,
        color: '#6B7280',
      });
      this.drawText(`Page ${i + 1} of ${totalPages}`, MARGIN_X, PAGE_HEIGHT - 34, {
        size: 8.5,
        color: '#6B7280',
        alignRightAt: PAGE_WIDTH - MARGIN_X,
      });
    }

    const objects: string[] = ['', ''];
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    const pageObjIds: number[] = [];
    for (const pageStream of this.pages) {
      const pageObjId = objects.length + 1;
      const contentObjId = objects.length + 2;
      pageObjIds.push(pageObjId);
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmtNum(PAGE_WIDTH)} ${fmtNum(PAGE_HEIGHT)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`
      );
      objects.push(`<< /Length ${pageStream.length} >>\nstream\n${pageStream}endstream`);
    }

    objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[1] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>`;

    const chunks: string[] = ['%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'];
    let byteOffset = chunks[0].length;
    const offsets: number[] = [0];

    for (let i = 0; i < objects.length; i++) {
      offsets.push(byteOffset);
      const entry = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
      chunks.push(entry);
      byteOffset += entry.length;
    }

    const xrefOffset = byteOffset;
    const totalObjs = objects.length + 1;
    let xref = `xref\n0 ${totalObjs}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    chunks.push(xref, `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

    const fullStr = chunks.join('');
    const bytes = new Uint8Array(fullStr.length);
    for (let i = 0; i < fullStr.length; i++) {
      bytes[i] = fullStr.charCodeAt(i) & 0xff;
    }
    return bytes;
  }
}

function getNormalizedReportParts(report: ScreeningReport) {
  const details = report.details || {
    child_name: report.child_name || 'Learner',
    age: 'Not specified',
    class_grade: 'Not specified',
    language_of_instruction: 'Not specified',
    date: report.test_date || 'Today',
    respondent_name: 'Parent/Teacher',
    respondent_role: 'Parent/Teacher',
    known_duration: 'At least 6 months',
  };

  const areas: ScreeningArea[] = (
    report.assessed_areas && report.assessed_areas.length > 0
      ? report.assessed_areas
      : (['dyslexia', 'dysgraphia', 'dyscalculia'] as ScreeningArea[])
  ).filter((a) => getScoreForArea(report, a) !== null && getScoreForArea(report, a) !== undefined);

  const signs = report.signs_noticed || [];
  const nextSteps =
    report.next_steps && report.next_steps.length > 0
      ? report.next_steps
      : [
          ...areas.map((area) => {
            const score = getScoreForArea(report, area) ?? 0;
            return `${AREA_METADATA[area].shortTitle}: ${getResultLevel(score).nextStep}.`;
          }),
          SCREENING_KIT_INTRO.visionHearingStep,
        ];

  return { details, areas, signs, nextSteps };
}

export function generateScreeningReportPdf(report: ScreeningReport): Uint8Array {
  const doc = new PdfDocBuilder();
  const { details, areas, signs, nextSteps } = getNormalizedReportParts(report);

  doc.drawRect(MARGIN_X, doc.y, CONTENT_WIDTH, 58, '#2D5A43');
  doc.drawText('BODH SETU • SCREENING REPORT', MARGIN_X + 16, doc.y + 13, {
    size: 13.5,
    bold: true,
    color: '#FFFFFF',
  });
  doc.drawText(
    `${details.child_name}, Age ${details.age}  •  ${report.test_type}  •  ${details.date}`,
    MARGIN_X + 16,
    doc.y + 34,
    { size: 9.5, color: '#DCEFE1' }
  );
  doc.y += 70;

  doc.drawSectionTitle('1. Child & Screening Details');
  const detailRows: [string, string, string, string][] = [
    ['Child Name', String(details.child_name), 'Age', String(details.age)],
    ['Class / Grade', details.class_grade || 'Not specified', 'Language', details.language_of_instruction || 'Not specified'],
    ['Screening Date', `${details.date}${report.test_time ? ` (${report.test_time})` : ''}`, 'Test Taken', report.test_type],
    [
      'Answered By',
      `${details.respondent_role}${details.respondent_name ? ` (${details.respondent_name})` : ''}`,
      'Known Child For',
      details.known_duration || 'At least 6 months',
    ],
  ];
  const col2X = MARGIN_X + CONTENT_WIDTH / 2 + 8;
  const maxValW1 = CONTENT_WIDTH / 2 - 96;
  const maxValW2 = CONTENT_WIDTH / 2 - 98;
  const wrappedDetailRows = detailRows.map(([l1, v1, l2, v2]) => ({
    l1,
    v1Lines: wrapText(v1, maxValW1, 9.5, true),
    l2,
    v2Lines: wrapText(v2, maxValW2, 9.5, true),
  }));
  const totalDetailLines = wrappedDetailRows.reduce(
    (sum, r) => sum + Math.max(r.v1Lines.length, r.v2Lines.length),
    0
  );
  const boxHeight = totalDetailLines * 13.5 + (wrappedDetailRows.length - 1) * 4 + 16;
  doc.ensureSpace(boxHeight + 8);
  doc.drawRect(MARGIN_X, doc.y, CONTENT_WIDTH, boxHeight, '#FAF7F2', '#E5DDD0');
  let rowY = doc.y + 9;
  for (const row of wrappedDetailRows) {
    doc.drawText(`${row.l1}:`, MARGIN_X + 12, rowY, { size: 9, color: '#6B7280' });
    row.v1Lines.forEach((ln, idx) => {
      doc.drawText(ln, MARGIN_X + 92, rowY + idx * 13.5, { size: 9.5, bold: true, color: '#1F2937' });
    });
    doc.drawText(`${row.l2}:`, col2X, rowY, { size: 9, color: '#6B7280' });
    row.v2Lines.forEach((ln, idx) => {
      doc.drawText(ln, col2X + 82, rowY + idx * 13.5, { size: 9.5, bold: true, color: '#1F2937' });
    });
    rowY += Math.max(row.v1Lines.length, row.v2Lines.length) * 13.5 + 4;
  }
  doc.y += boxHeight + 12;

  doc.drawSectionTitle('2. Screening Results (Out of 30 Points)');
  for (const area of areas) {
    const score = getScoreForArea(report, area) ?? 0;
    const meta = AREA_METADATA[area];
    const levelInfo = getResultLevel(score);
    const summaryText = formatSummaryLine(area, score);
    const summaryLines = wrapText(summaryText, CONTENT_WIDTH - 24, 9.2);
    const cardHeight = 49 + summaryLines.length * 12.5;

    doc.ensureSpace(cardHeight + 8);
    doc.drawRect(MARGIN_X, doc.y, CONTENT_WIDTH, cardHeight, '#FFFFFF', '#DCE5D9');

    doc.drawText(meta.cardLabel, MARGIN_X + 12, doc.y + 9, {
      size: 9.2,
      bold: true,
      color: '#4A5D4F',
    });
    doc.drawText(levelInfo.level, MARGIN_X + 12, doc.y + 22, {
      size: 12,
      bold: true,
      color: '#1F2937',
    });
    doc.drawText(`${score} of 30 points`, MARGIN_X + 12, doc.y + 23, {
      size: 9.5,
      bold: true,
      color: '#4A5D4F',
      alignRightAt: PAGE_WIDTH - MARGIN_X - 12,
    });

    const barW = CONTENT_WIDTH - 24;
    const fillW = Math.max(4, Math.min(barW, (score / 30) * barW));
    const fillHex = score >= 18 ? '#DC2626' : score >= 10 ? '#F59E0B' : '#16A34A';
    doc.drawRect(MARGIN_X + 12, doc.y + 38, barW, 6.5, '#EDF2EC');
    doc.drawRect(MARGIN_X + 12, doc.y + 38, fillW, 6.5, fillHex);

    let lineY = doc.y + 50;
    for (const ln of summaryLines) {
      doc.drawText(ln, MARGIN_X + 12, lineY, { size: 9.2, color: '#37493D' });
      lineY += 12.5;
    }

    doc.y += cardHeight + 7;
  }
  doc.y += 5;

  doc.drawSectionTitle('3. Signs Noticed (Answered "Often")');
  if (signs.length === 0) {
    doc.ensureSpace(20);
    doc.drawText('No questions were answered "Often" in this screening.', MARGIN_X, doc.y, {
      size: 9.5,
      color: '#5C6E61',
    });
    doc.y += 18;
  } else {
    for (const s of signs) {
      const areaLabel = AREA_METADATA[s.area]?.shortTitle || s.area;
      const wrapped = wrapText(`• [${areaLabel} #${s.number}] ${s.question}`, CONTENT_WIDTH - 8, 9.2);
      doc.ensureSpace(wrapped.length * 13 + 3);
      for (const ln of wrapped) {
        doc.drawText(ln, MARGIN_X + 4, doc.y, { size: 9.2, color: '#1F2937' });
        doc.y += 13;
      }
      doc.y += 2;
    }
    doc.y += 6;
  }

  doc.drawSectionTitle("4. Child's Strengths");
  const strengthsText = report.strengths?.trim() || 'No strengths note was recorded for this screening.';
  const strengthLines = wrapText(strengthsText, CONTENT_WIDTH - 24, 9.2);
  const strengthBoxH = strengthLines.length * 13 + 14;
  doc.ensureSpace(strengthBoxH + 8);
  doc.drawRect(MARGIN_X, doc.y, CONTENT_WIDTH, strengthBoxH, '#EBF7EE', '#CDE5D3');
  let sy = doc.y + 9;
  for (const ln of strengthLines) {
    doc.drawText(ln, MARGIN_X + 12, sy, { size: 9.2, color: '#1F2937' });
    sy += 13;
  }
  doc.y += strengthBoxH + 12;

  doc.drawSectionTitle('5. Recommended Next Steps');
  for (const step of nextSteps) {
    const wrapped = wrapText(`• ${step}`, CONTENT_WIDTH - 8, 9.2);
    doc.ensureSpace(wrapped.length * 13 + 3);
    for (const ln of wrapped) {
      doc.drawText(ln, MARGIN_X + 4, doc.y, { size: 9.2, color: '#1F2937' });
      doc.y += 13;
    }
    doc.y += 2;
  }
  doc.y += 6;

  doc.drawSectionTitle('6. Important Notice');
  const noticeBody = `${report.notice || SCREENING_KIT_INTRO.reportNotice} ${SCREENING_KIT_INTRO.shortNotice}`;
  const noticeLines = wrapText(noticeBody, CONTENT_WIDTH - 24, 9);
  const noticeBoxH = noticeLines.length * 13 + 14;
  doc.ensureSpace(noticeBoxH + 6);
  doc.drawRect(MARGIN_X, doc.y, CONTENT_WIDTH, noticeBoxH, '#FAF7F2', '#E5DDD0');
  let ny = doc.y + 9;
  for (const ln of noticeLines) {
    doc.drawText(ln, MARGIN_X + 12, ny, { size: 9, color: '#4A5D4F' });
    ny += 13;
  }
  doc.y += noticeBoxH + 8;

  return doc.buildPdfBytes();
}

export function buildScreeningReportHtml(report: ScreeningReport): string {
  const { details, areas, signs, nextSteps } = getNormalizedReportParts(report);

  const areaCardsHtml = areas
    .map((area) => {
      const score = getScoreForArea(report, area) ?? 0;
      const meta = AREA_METADATA[area];
      const info = getResultLevel(score);
      const pct = Math.min(100, Math.max(4, Math.round((score / 30) * 100)));
      const color = score >= 18 ? '#DC2626' : score >= 10 ? '#F59E0B' : '#16A34A';
      return `
        <div class="card">
          <div class="card-label">${escapeHtml(meta.cardLabel)}</div>
          <div class="card-row">
            <span class="card-level">${escapeHtml(info.level)}</span>
            <span class="card-score">${score} of 30 points</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>
          <div class="card-summary">${escapeHtml(formatSummaryLine(area, score))}</div>
        </div>`;
    })
    .join('');

  const signsHtml =
    signs.length > 0
      ? `<ul class="list">${signs
          .map(
            (s) =>
              `<li><strong>[${escapeHtml(AREA_METADATA[s.area]?.shortTitle || s.area)} #${s.number}]</strong> ${escapeHtml(s.question)}</li>`
          )
          .join('')}</ul>`
      : `<p class="muted">No questions were answered "Often" in this screening.</p>`;

  const nextStepsHtml = `<ul class="list">${nextSteps
    .map((step) => `<li>${escapeHtml(step)}</li>`)
    .join('')}</ul>`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: A4; margin: 16mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1F2937; padding: 28px; font-size: 12px; line-height: 1.45; background: #FFFFFF; }
    .banner { background: #2D5A43; color: #fff; padding: 18px 20px; border-radius: 10px; margin-bottom: 18px; }
    .banner h1 { margin: 0 0 4px 0; font-size: 18px; letter-spacing: 0.4px; }
    .banner p { margin: 0; color: #DCEFE1; font-size: 12px; }
    h2 { color: #2D5A43; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; border-bottom: 1px solid #DCE5D9; padding-bottom: 4px; margin: 16px 0 8px 0; }
    .details { background: #FAF7F2; border: 1px solid #E5DDD0; border-radius: 8px; padding: 12px 14px; display: table; width: 100%; box-sizing: border-box; }
    .details-row { display: table-row; }
    .details-cell { display: table-cell; width: 50%; padding: 3px 6px 3px 0; font-size: 11.5px; }
    .label { color: #6B7280; }
    .card { border: 1px solid #DCE5D9; border-radius: 8px; padding: 11px 14px; margin-bottom: 8px; }
    .card-label { font-size: 11px; font-weight: 600; color: #4A5D4F; margin-bottom: 4px; }
    .card-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }
    .card-level { font-size: 15px; font-weight: 800; }
    .card-score { font-size: 11.5px; font-weight: 600; color: #4A5D4F; }
    .bar-track { height: 7px; background: #EDF2EC; border-radius: 4px; overflow: hidden; margin-bottom: 6px; }
    .bar-fill { height: 7px; border-radius: 4px; }
    .card-summary { font-size: 11px; color: #37493D; }
    .list { margin: 4px 0 0 18px; padding: 0; }
    .list li { margin-bottom: 4px; }
    .strengths { background: #EBF7EE; border: 1px solid #CDE5D3; border-radius: 8px; padding: 10px 12px; }
    .notice { background: #FAF7F2; border: 1px solid #E5DDD0; border-radius: 8px; padding: 10px 12px; color: #4A5D4F; font-size: 11px; }
    .muted { color: #5C6E61; font-style: italic; }
    .footer { margin-top: 20px; border-top: 1px solid #E5EAE3; padding-top: 8px; font-size: 10px; color: #6B7280; }
  </style>
</head>
<body>
  <div class="banner">
    <h1>BODH SETU &bull; SCREENING REPORT</h1>
    <p>${escapeHtml(String(details.child_name))}, Age ${escapeHtml(String(details.age))} &bull; ${escapeHtml(report.test_type)} &bull; ${escapeHtml(details.date)}</p>
  </div>

  <h2>1. Child &amp; Screening Details</h2>
  <div class="details">
    <div class="details-row">
      <div class="details-cell"><span class="label">Child Name:</span> <strong>${escapeHtml(String(details.child_name))}</strong></div>
      <div class="details-cell"><span class="label">Age:</span> <strong>${escapeHtml(String(details.age))}</strong></div>
    </div>
    <div class="details-row">
      <div class="details-cell"><span class="label">Class / Grade:</span> <strong>${escapeHtml(details.class_grade || 'Not specified')}</strong></div>
      <div class="details-cell"><span class="label">Language:</span> <strong>${escapeHtml(details.language_of_instruction || 'Not specified')}</strong></div>
    </div>
    <div class="details-row">
      <div class="details-cell"><span class="label">Screening Date:</span> <strong>${escapeHtml(details.date)}${report.test_time ? ` (${escapeHtml(report.test_time)})` : ''}</strong></div>
      <div class="details-cell"><span class="label">Test Taken:</span> <strong>${escapeHtml(report.test_type)}</strong></div>
    </div>
    <div class="details-row">
      <div class="details-cell"><span class="label">Answered By:</span> <strong>${escapeHtml(details.respondent_role)}${details.respondent_name ? ` (${escapeHtml(details.respondent_name)})` : ''}</strong></div>
      <div class="details-cell"><span class="label">Known Child For:</span> <strong>${escapeHtml(details.known_duration || 'At least 6 months')}</strong></div>
    </div>
  </div>

  <h2>2. Screening Results (Out of 30 Points)</h2>
  ${areaCardsHtml}

  <h2>3. Signs Noticed (Answered "Often")</h2>
  ${signsHtml}

  <h2>4. Child's Strengths</h2>
  <div class="strengths">${escapeHtml(report.strengths?.trim() || 'No strengths note was recorded for this screening.')}</div>

  <h2>5. Recommended Next Steps</h2>
  ${nextStepsHtml}

  <h2>6. Important Notice</h2>
  <div class="notice">${escapeHtml(report.notice || SCREENING_KIT_INTRO.reportNotice)} ${escapeHtml(SCREENING_KIT_INTRO.shortNotice)}</div>

  <div class="footer">Bodh Setu &bull; Screening Report (Not a clinical diagnosis)</div>
</body>
</html>`;
}

function triggerWebPdfDownload(pdfBytes: Uint8Array, fileName: string): void {
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function printHtmlViaHiddenFrame(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1000);
    }
  }, 120);
}

export async function exportScreeningReportPdf(report: ScreeningReport): Promise<void> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const pdfBytes = generateScreeningReportPdf(report);
    const safeName = (report.child_name || 'child')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    triggerWebPdfDownload(pdfBytes, `bodh-setu-screening-report-${safeName}-${report.id}.pdf`);
    return;
  }

  const html = buildScreeningReportHtml(report);
  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share Screening Report PDF',
      UTI: 'com.adobe.pdf',
    });
  } else {
    await Print.printAsync({ uri });
  }
}

export async function printScreeningReport(report: ScreeningReport): Promise<void> {
  const html = buildScreeningReportHtml(report);
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    printHtmlViaHiddenFrame(html);
    return;
  }
  await Print.printAsync({ html });
}
