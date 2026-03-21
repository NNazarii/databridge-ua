import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import fs   from 'fs';
import path from 'path';

// ── ReportData interface ──────────────────────────────────────

export interface ReportData {
  reportId:    string;
  companyName: string;
  edrpou:      string;
  generatedAt: string;
  language:    string;
  riskScore:   number;
  riskLevel:   'low' | 'medium' | 'high' | 'critical';
  sanctions:   { list: string; status: 'clear' | 'match'; details?: string }[];
  founders:    { name: string; role: string; ownership?: string }[];
  financials:  { year: number; revenue?: string; profit?: string; employees?: number }[];
  legalCases:  { caseNumber: string; court: string; status: string; date: string }[];
  keyFindings: string[];
}

// ── Layout constants ──────────────────────────────────────────

const A4_W      = 595.28;  // A4 width in points
const A4_H      = 841.89;  // A4 height in points
const MARGIN    = 56.7;    // ~20 mm in points
const CONTENT_W = A4_W - 2 * MARGIN;

// ── Color helpers ─────────────────────────────────────────────

function hexRgb(h: string) {
  return rgb(
    parseInt(h.slice(1, 3), 16) / 255,
    parseInt(h.slice(3, 5), 16) / 255,
    parseInt(h.slice(5, 7), 16) / 255,
  );
}

const C_DARK_BLUE = hexRgb('#1E3A5F');
const C_BODY      = hexRgb('#333333');
const C_MUTED     = hexRgb('#64748B');
const C_BORDER    = hexRgb('#E2E8F0');
const C_ROW_ALT   = hexRgb('#F8FAFC');
const C_HDR_BG    = hexRgb('#EEF4FF');

const RISK_COLOR: Record<string, string> = {
  low:      '#16A34A',
  medium:   '#D97706',
  high:     '#EA580C',
  critical: '#DC2626',
};
const RISK_BG: Record<string, string> = {
  low:      '#F0FDF4',
  medium:   '#FFFBEB',
  high:     '#FFF7ED',
  critical: '#FEF2F2',
};

// ── Coordinate helper ─────────────────────────────────────────
// pdf-lib origin is bottom-left; we track Y from the top of the page.
const pY = (fromTop: number) => A4_H - fromTop;

// ── Font pair ─────────────────────────────────────────────────

interface Fonts { regular: PDFFont; bold: PDFFont }

// ── Text wrapping ─────────────────────────────────────────────

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(test, size) <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function drawWrappedText(
  page:     PDFPage,
  text:     string,
  x:        number,
  yTop:     number,
  maxWidth: number,
  size:     number,
  font:     PDFFont,
  color:    ReturnType<typeof rgb>,
  gap:      number,
): number {
  const lines = wrapText(text, font, size, maxWidth);
  let curY = yTop;
  for (const line of lines) {
    page.drawText(line, { x, y: pY(curY + size), size, font, color });
    curY += size + gap;
  }
  return curY;
}

// ── Page header ───────────────────────────────────────────────

function drawPageHeader(page: PDFPage, pageNum: number, fonts: Fonts): void {
  page.drawText('DataBridge UA', {
    x: MARGIN, y: pY(14),
    size: 9, font: fonts.bold, color: C_DARK_BLUE,
  });

  const label  = `Page ${pageNum}`;
  const labelW = fonts.regular.widthOfTextAtSize(label, 9);
  page.drawText(label, {
    x: A4_W - MARGIN - labelW, y: pY(14),
    size: 9, font: fonts.regular, color: C_MUTED,
  });

  page.drawLine({
    start: { x: MARGIN, y: pY(20) },
    end:   { x: A4_W - MARGIN, y: pY(20) },
    thickness: 0.5, color: C_BORDER,
  });
}

// ── Section header, returns new yTop ─────────────────────────

function drawSectionHeader(page: PDFPage, title: string, yTop: number, fonts: Fonts): number {
  page.drawText(title, {
    x: MARGIN, y: pY(yTop + 14),
    size: 14, font: fonts.bold, color: C_DARK_BLUE,
  });
  page.drawLine({
    start: { x: MARGIN, y: pY(yTop + 18) },
    end:   { x: A4_W - MARGIN, y: pY(yTop + 18) },
    thickness: 0.8, color: C_DARK_BLUE,
  });
  return yTop + 26;
}

// ── Sub-header, returns new yTop ──────────────────────────────

function drawSubHeader(page: PDFPage, title: string, yTop: number, fonts: Fonts): number {
  page.drawText(title, {
    x: MARGIN, y: pY(yTop + 11),
    size: 11, font: fonts.bold, color: C_DARK_BLUE,
  });
  return yTop + 19;
}

// ── Table, returns new yTop ───────────────────────────────────

interface Column { header: string; width: number }

function drawTable(
  page:    PDFPage,
  yTop:    number,
  columns: Column[],
  rows:    string[][],
  fonts:   Fonts,
  colorFn?: (row: string[], colIdx: number) => string | null,
): number {
  const ROW_H = 20;
  const HDR_H = 22;
  let curY = yTop;

  // Header background + border
  page.drawRectangle({
    x: MARGIN, y: pY(curY + HDR_H),
    width: CONTENT_W, height: HDR_H,
    color: C_HDR_BG, borderColor: C_BORDER, borderWidth: 0.3,
  });

  // Header text
  let xPos = MARGIN + 4;
  for (const col of columns) {
    page.drawText(col.header, {
      x: xPos, y: pY(curY + HDR_H - 6),
      size: 9, font: fonts.bold, color: C_DARK_BLUE,
    });
    xPos += col.width;
  }
  curY += HDR_H;

  // Data rows
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    if (i % 2 === 0) {
      page.drawRectangle({
        x: MARGIN, y: pY(curY + ROW_H),
        width: CONTENT_W, height: ROW_H,
        color: C_ROW_ALT,
      });
    }
    page.drawRectangle({
      x: MARGIN, y: pY(curY + ROW_H),
      width: CONTENT_W, height: ROW_H,
      borderColor: C_BORDER, borderWidth: 0.2,
    });

    xPos = MARGIN + 4;
    row.forEach((cell, j) => {
      const customColor = colorFn?.(row, j) ?? null;
      const cellColor   = customColor ? hexRgb(customColor) : C_BODY;
      const colW        = columns[j]?.width ?? 80;

      // Truncate to fit column
      let text = cell;
      while (text.length > 1 && fonts.regular.widthOfTextAtSize(text, 9) > colW - 8) {
        text = text.slice(0, -1);
      }
      if (text !== cell) text = text.slice(0, -1) + '…';

      page.drawText(text, {
        x: xPos, y: pY(curY + ROW_H - 6),
        size: 9, font: fonts.regular, color: cellColor,
      });
      xPos += colW;
    });

    curY += ROW_H;
  }
  return curY + 8;
}

// ── Risk badge, returns new yTop ─────────────────────────────

function drawRiskBadge(
  page:  PDFPage,
  score: number,
  level: string,
  x:     number,
  yTop:  number,
  fonts: Fonts,
): number {
  const color   = RISK_COLOR[level] ?? '#64748B';
  const bgColor = RISK_BG[level]    ?? '#F8FAFC';
  const W = 80;
  const H = 80;

  page.drawRectangle({
    x, y: pY(yTop + H),
    width: W, height: H,
    color: hexRgb(bgColor), borderColor: hexRgb(color), borderWidth: 1.5,
  });

  // Score number
  const scoreStr = String(score);
  const scoreW   = fonts.bold.widthOfTextAtSize(scoreStr, 32);
  page.drawText(scoreStr, {
    x: x + (W - scoreW) / 2, y: pY(yTop + 42),
    size: 32, font: fonts.bold, color: hexRgb(color),
  });

  // /100
  const sub  = '/ 100';
  const subW = fonts.regular.widthOfTextAtSize(sub, 9);
  page.drawText(sub, {
    x: x + (W - subW) / 2, y: pY(yTop + 56),
    size: 9, font: fonts.regular, color: C_MUTED,
  });

  // Level label
  const levelText = `${level.toUpperCase()} RISK`;
  const levelW    = fonts.bold.widthOfTextAtSize(levelText, 10);
  page.drawText(levelText, {
    x: x + (W - levelW) / 2, y: pY(yTop + 70),
    size: 10, font: fonts.bold, color: hexRgb(color),
  });

  return yTop + H + 8;
}

// ── Main export ───────────────────────────────────────────────

export async function generateReportPDF(reportData: ReportData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfDoc.registerFontkit(fontkit as any);

  const fontsDir     = path.join(process.cwd(), 'public', 'fonts');
  const regularBytes = fs.readFileSync(path.join(fontsDir, 'Roboto-Regular.ttf'));
  const boldBytes    = fs.readFileSync(path.join(fontsDir, 'Roboto-Bold.ttf'));

  const regularFont = await pdfDoc.embedFont(regularBytes);
  const boldFont    = await pdfDoc.embedFont(boldBytes);
  const fonts: Fonts = { regular: regularFont, bold: boldFont };

  const dateFormatted = new Date(reportData.generatedAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

  // ════════════════════════════════════════════════════════════
  // PAGE 1 — Cover
  // ════════════════════════════════════════════════════════════
  const p1 = pdfDoc.addPage([A4_W, A4_H]);
  drawPageHeader(p1, 1, fonts);

  // Logo
  const logoText = 'DataBridge UA';
  const logoSize = 26;
  const logoW    = fonts.bold.widthOfTextAtSize(logoText, logoSize);
  p1.drawText(logoText, {
    x: (A4_W - logoW) / 2, y: pY(58),
    size: logoSize, font: fonts.bold, color: C_DARK_BLUE,
  });

  // Tagline
  const tagline  = 'Ukrainian Company Compliance Intelligence';
  const taglineW = fonts.regular.widthOfTextAtSize(tagline, 10);
  p1.drawText(tagline, {
    x: (A4_W - taglineW) / 2, y: pY(76),
    size: 10, font: fonts.regular, color: C_MUTED,
  });

  // Divider
  p1.drawLine({
    start: { x: MARGIN, y: pY(88) }, end: { x: A4_W - MARGIN, y: pY(88) },
    thickness: 1.5, color: C_DARK_BLUE,
  });

  // "COMPLIANCE VERIFICATION REPORT" label
  const rptLabel  = 'COMPLIANCE VERIFICATION REPORT';
  const rptLabelW = fonts.regular.widthOfTextAtSize(rptLabel, 11);
  p1.drawText(rptLabel, {
    x: (A4_W - rptLabelW) / 2, y: pY(110),
    size: 11, font: fonts.regular, color: C_MUTED,
  });

  // Company name (large, may wrap)
  const nameSize  = 22;
  const nameLines = wrapText(reportData.companyName, fonts.bold, nameSize, CONTENT_W);
  let nameY = 138;
  for (const line of nameLines) {
    const lineW = fonts.bold.widthOfTextAtSize(line, nameSize);
    p1.drawText(line, {
      x: (A4_W - lineW) / 2, y: pY(nameY),
      size: nameSize, font: fonts.bold, color: C_DARK_BLUE,
    });
    nameY += 30;
  }

  // EDRPOU
  const edrpouText = `EDRPOU: ${reportData.edrpou}`;
  const edrpouW    = fonts.regular.widthOfTextAtSize(edrpouText, 11);
  p1.drawText(edrpouText, {
    x: (A4_W - edrpouW) / 2, y: pY(nameY + 6),
    size: 11, font: fonts.regular, color: C_MUTED,
  });

  // Risk badge — centered
  const badgeX = (A4_W - 80) / 2;
  drawRiskBadge(p1, reportData.riskScore, reportData.riskLevel, badgeX, nameY + 24, fonts);

  // Meta info box
  const metaItems: [string, string][] = [
    ['Report Date:',  dateFormatted],
    ['Language:',     reportData.language.toUpperCase()],
    ['Report ID:',    reportData.reportId],
  ];
  const metaTop = 298;
  const metaH   = metaItems.length * 20 + 12;

  p1.drawRectangle({
    x: MARGIN, y: pY(metaTop + metaH),
    width: CONTENT_W, height: metaH,
    color: C_ROW_ALT,
  });

  let metaY = metaTop + 18;
  for (const [label, value] of metaItems) {
    p1.drawText(label, {
      x: MARGIN + 8, y: pY(metaY),
      size: 10, font: fonts.bold, color: C_DARK_BLUE,
    });
    const labelW = fonts.bold.widthOfTextAtSize(label, 10);
    p1.drawText(value, {
      x: MARGIN + 8 + labelW + 6, y: pY(metaY),
      size: 10, font: fonts.regular, color: C_BODY,
    });
    metaY += 20;
  }

  // Footer
  p1.drawLine({
    start: { x: MARGIN, y: pY(800) }, end: { x: A4_W - MARGIN, y: pY(800) },
    thickness: 0.4, color: C_BORDER,
  });
  const f1  = 'Confidential — For authorized use only';
  const f1W = fonts.regular.widthOfTextAtSize(f1, 8);
  p1.drawText(f1, { x: (A4_W - f1W) / 2, y: pY(812), size: 8, font: fonts.regular, color: C_MUTED });

  const f2  = 'Generated by DataBridge UA · databridge-ua.vercel.app';
  const f2W = fonts.regular.widthOfTextAtSize(f2, 8);
  p1.drawText(f2, { x: (A4_W - f2W) / 2, y: pY(824), size: 8, font: fonts.regular, color: C_MUTED });

  // ════════════════════════════════════════════════════════════
  // PAGE 2 — Executive Summary
  // ════════════════════════════════════════════════════════════
  const p2 = pdfDoc.addPage([A4_W, A4_H]);
  drawPageHeader(p2, 2, fonts);

  let y2 = drawSectionHeader(p2, 'Executive Summary', 28, fonts);

  // Risk badge (left column)
  drawRiskBadge(p2, reportData.riskScore, reportData.riskLevel, MARGIN, y2, fonts);

  // Risk description (right column)
  const riskDescMap: Record<string, string> = {
    low:      'This company presents a LOW risk profile. No significant sanctions, legal, or financial concerns were identified. Standard due diligence is recommended.',
    medium:   'This company presents a MEDIUM risk profile. Some risk factors require attention. Enhanced due diligence is recommended before engagement.',
    high:     'This company presents a HIGH risk profile. Significant risk factors detected. Senior review and enhanced due diligence required.',
    critical: 'This company presents a CRITICAL risk profile. Serious concerns identified including potential sanctions exposure. Engagement not recommended without legal review.',
  };
  drawWrappedText(
    p2, riskDescMap[reportData.riskLevel] ?? '',
    MARGIN + 90, y2 + 8,
    CONTENT_W - 94, 9.5, fonts.regular, C_BODY, 5,
  );
  y2 += 98;

  // Key Findings
  y2 = drawSubHeader(p2, 'Key Findings', y2, fonts);
  for (let i = 0; i < reportData.keyFindings.length; i++) {
    y2 = drawWrappedText(
      p2, `${i + 1}.  ${reportData.keyFindings[i]}`,
      MARGIN + 4, y2, CONTENT_W - 8, 10, fonts.regular, C_BODY, 3,
    );
    y2 += 4;
  }

  y2 += 10;

  // Sanctions Screening
  y2 = drawSubHeader(p2, 'Sanctions Screening', y2, fonts);
  drawTable(
    p2, y2,
    [
      { header: 'Sanctions List', width: 160 },
      { header: 'Status',         width: 80  },
      { header: 'Details',        width: 241 },
    ],
    reportData.sanctions.map(s => [
      s.list,
      s.status === 'clear' ? 'CLEAR' : 'MATCH',
      s.details ?? (s.status === 'clear' ? 'No records found' : '—'),
    ]),
    fonts,
    (row, col) => {
      if (col === 1) return row[1] === 'CLEAR' ? '#16A34A' : '#DC2626';
      return null;
    },
  );

  // ════════════════════════════════════════════════════════════
  // PAGE 3 — Detailed Analysis
  // ════════════════════════════════════════════════════════════
  const p3 = pdfDoc.addPage([A4_W, A4_H]);
  drawPageHeader(p3, 3, fonts);

  let y3 = drawSectionHeader(p3, 'Detailed Analysis', 28, fonts);

  // Ownership
  y3 = drawSubHeader(p3, 'Ownership Structure & Beneficial Owners', y3, fonts);
  if (reportData.founders.length === 0) {
    p3.drawText('No ownership data available.', {
      x: MARGIN, y: pY(y3 + 10), size: 9, font: fonts.regular, color: C_MUTED,
    });
    y3 += 20;
  } else {
    y3 = drawTable(
      p3, y3,
      [
        { header: 'Name',      width: 210 },
        { header: 'Role',      width: 145 },
        { header: 'Ownership', width: 126 },
      ],
      reportData.founders.map(f => [f.name, f.role, f.ownership ?? '—']),
      fonts,
    );
  }

  y3 += 6;

  // Financials
  y3 = drawSubHeader(p3, 'Financial Summary (Last 3 Years)', y3, fonts);
  if (reportData.financials.length === 0) {
    p3.drawText('No financial data available.', {
      x: MARGIN, y: pY(y3 + 10), size: 9, font: fonts.regular, color: C_MUTED,
    });
    y3 += 20;
  } else {
    y3 = drawTable(
      p3, y3,
      [
        { header: 'Year',       width: 55  },
        { header: 'Revenue',    width: 142 },
        { header: 'Net Profit', width: 142 },
        { header: 'Employees',  width: 142 },
      ],
      reportData.financials.map(f => [
        String(f.year),
        f.revenue   ?? '—',
        f.profit    ?? '—',
        f.employees != null ? f.employees.toLocaleString() : '—',
      ]),
      fonts,
    );
  }

  y3 += 6;

  // Legal proceedings
  y3 = drawSubHeader(p3, 'Legal Proceedings', y3, fonts);
  if (reportData.legalCases.length === 0) {
    p3.drawText('No court cases on record.', {
      x: MARGIN, y: pY(y3 + 10), size: 9, font: fonts.regular, color: C_MUTED,
    });
  } else {
    drawTable(
      p3, y3,
      [
        { header: 'Case Number', width: 110 },
        { header: 'Court',       width: 185 },
        { header: 'Status',      width: 80  },
        { header: 'Date',        width: 106 },
      ],
      reportData.legalCases.map(c => [c.caseNumber, c.court, c.status.toUpperCase(), c.date]),
      fonts,
      (row, col) => {
        if (col === 2) {
          if (row[2] === 'OPEN')   return '#DC2626';
          if (row[2] === 'APPEAL') return '#D97706';
          if (row[2] === 'CLOSED') return '#16A34A';
        }
        return null;
      },
    );
  }

  // ════════════════════════════════════════════════════════════
  // PAGE 4 — Methodology
  // ════════════════════════════════════════════════════════════
  const p4 = pdfDoc.addPage([A4_W, A4_H]);
  drawPageHeader(p4, 4, fonts);

  let y4 = drawSectionHeader(p4, 'Methodology & Data Sources', 28, fonts);

  // Methodology paragraph
  y4 = drawWrappedText(
    p4,
    'The DataBridge UA risk score (0–100) is calculated using a multi-factor weighted model ' +
    'covering five primary risk dimensions: sanctions exposure (30%), financial health (25%), ' +
    'legal proceedings (20%), ownership transparency (15%), and company status (10%). ' +
    'Each factor is scored independently based on data from official registries, then ' +
    'aggregated into a composite score. Scores ≤30 = low; 31–60 = medium; 61–80 = high; >80 = critical.',
    MARGIN, y4, CONTENT_W, 10, fonts.regular, C_BODY, 4,
  );

  y4 += 14;

  // Data sources
  y4 = drawSubHeader(p4, 'Data Sources', y4, fonts);

  const sources: [string, string][] = [
    ['EDR (Єдиний державний реєстр)',    'Ukrainian State Company Registry'],
    ['OFAC SDN List',                    'US Treasury — Office of Foreign Assets Control'],
    ['EU Consolidated Sanctions List',   'European Union External Action Service'],
    ['UK Financial Sanctions List',      'HM Treasury — Office of Financial Sanctions'],
    ['UA NACP Register',                 'National Agency on Corruption Prevention (Ukraine)'],
    ['COURT.GOV.UA / OpenDataBot',       'Ukrainian Court Registry & Procurement Data'],
  ];

  for (const [name, desc] of sources) {
    p4.drawText(`• ${name}`, {
      x: MARGIN + 4, y: pY(y4 + 11),
      size: 10, font: fonts.bold, color: C_DARK_BLUE,
    });
    y4 += 14;
    p4.drawText(`  ${desc}`, {
      x: MARGIN + 4, y: pY(y4 + 11),
      size: 9, font: fonts.regular, color: C_MUTED,
    });
    y4 += 18;
  }

  y4 += 8;

  // Disclaimer
  y4 = drawSubHeader(p4, 'Disclaimer', y4, fonts);
  drawWrappedText(
    p4,
    'This report is provided for informational purposes only and does not constitute legal, financial, ' +
    'or compliance advice. DataBridge UA compiles data from publicly available sources and cannot ' +
    'guarantee completeness or accuracy. Users are responsible for conducting their own due diligence ' +
    'and for compliance with applicable laws. This report is confidential and intended solely for the ' +
    'authorized recipient. Redistribution without written consent of DataBridge UA is prohibited.',
    MARGIN, y4, CONTENT_W, 9, fonts.regular, C_MUTED, 4,
  );

  // Final footer
  p4.drawLine({
    start: { x: MARGIN, y: pY(800) }, end: { x: A4_W - MARGIN, y: pY(800) },
    thickness: 0.4, color: C_BORDER,
  });
  const ff  = `Generated by DataBridge UA · databridge-ua.vercel.app · Report ID: ${reportData.reportId}`;
  const ffW = fonts.regular.widthOfTextAtSize(ff, 8);
  p4.drawText(ff, { x: (A4_W - ffW) / 2, y: pY(814), size: 8, font: fonts.regular, color: C_MUTED });

  // ── Return PDF bytes ──────────────────────────────────────
  return pdfDoc.save();
}
