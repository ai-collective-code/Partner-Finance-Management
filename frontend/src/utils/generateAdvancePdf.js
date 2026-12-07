import jsPDF from 'jspdf';
import { AIC_LOGO, BHARAT_LOGO, SIGNATURE } from './billingAssets';

// Advance invoice, laid out like the company's own proforma (PI-2026/031): letter page, AiC logo
// top right, company and customer on the left, number / date / ref / total on the right, one item
// line, sub total and grand total, detail of taxes, payment term, signature, and the Bharat Content
// Fireworks footer. An advance carries no GST; GST on the full value is charged in the final invoice.
// All numbers come from the server.

const PAGE_W = 612;
const BORDER = 0.75;
const PINK_WASH = [253, 233, 249]; // the light pink mark behind the tables on the letterhead

// 13,80,000.00
const inr = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// 13,80,000 (paise only when there are any)
const inrShort = (n) => {
  const v = Math.round(Number(n || 0) * 100) / 100;
  return v.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
};
const fmtDate = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : '');
const pctText = (p) => String(Math.round(p * 100) / 100);

export function generateAdvancePdf(doc, company = {}) {
  const pdf = new jsPDF({ unit: 'pt', format: 'letter' });
  const companyName = (company.name || 'AI Collective').toUpperCase();
  const advance = Number(doc.total) || 0;
  const projectValue = Number(doc.project_value) || 0;
  const pct = projectValue > 0 ? (advance / projectValue) * 100 : null;
  const refText = pct !== null ? `${pctText(pct)}% Advance` : 'Advance';

  pdf.setLineWidth(BORDER);
  pdf.setDrawColor(0);
  pdf.setTextColor(0);

  // ── Letterhead: pink mark, AiC logo, footer line and Bharat Content Fireworks logo
  const letterhead = () => {
    pdf.setFillColor(...PINK_WASH);
    pdf.rect(357, 336, 48, 121, 'F');
    pdf.rect(249, 402, 156, 55, 'F');
    pdf.addImage(AIC_LOGO, 'PNG', 535, 12, 64, 41.6);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(110);
    pdf.text('Bharat Content Fireworks, a brand extension of AI Collective Private Limited.', 310, 754, { align: 'center' });
    pdf.setTextColor(0);
    pdf.addImage(BHARAT_LOGO, 'PNG', 533, 733, 54, 45);
  };
  letterhead();

  // ── Title
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(20);
  pdf.text('PROFORMA INVOICE', PAGE_W / 2, 111, { align: 'center' });

  // A ruled cell with wrapped text. opts: { b: bold, s: size, a: 'left' | 'center' | 'right', fill }
  const cell = (x0, x1, top, h, text, opts = {}) => {
    if (opts.fill) { pdf.setFillColor(...opts.fill); pdf.rect(x0, top, x1 - x0, h, 'FD'); } else pdf.rect(x0, top, x1 - x0, h);
    if (text === undefined || text === null || text === '') return;
    const size = opts.s || 8.5;
    pdf.setFont('helvetica', opts.b ? 'bold' : 'normal');
    pdf.setFontSize(size);
    const pad = 5;
    const lines = pdf.splitTextToSize(String(text), x1 - x0 - pad * 2);
    const lineH = size * 1.2;
    const startY = top + (h - lines.length * lineH) / 2 + size * 0.9;
    const a = opts.a || 'left';
    const x = a === 'right' ? x1 - pad : a === 'center' ? (x0 + x1) / 2 : x0 + pad;
    lines.forEach((l, i) => pdf.text(l, x, startY + i * lineH, { align: a }));
  };
  // Height a cell needs for its text, at least minH
  const fits = (width, text, size = 8.5, minH = 25) => {
    pdf.setFontSize(size);
    const n = pdf.splitTextToSize(String(text || ''), width - 10).length;
    return Math.max(minH, n * size * 1.2 + 12);
  };

  // ── Company and customer (left), document details (right)
  const L = [86, 171, 393]; // label, value, right edge
  const Rt = [393, 461, 557];
  let y = 136;
  const leftRows = [
    ['Company Name:', companyName, true, 26],
    ['Address:', company.address, false, 43],
    ['GSTIN:', company.gstin, false, 25],
    ['Customer Name:', String(doc.client_name || '').toUpperCase(), true, 26],
    ['Address:', doc.client_address, false, 49],
    ['GSTIN:', doc.client_gstin, false, 25],
  ];
  leftRows.forEach(([lab, val, bold, minH]) => {
    const h = fits(L[2] - L[1], val, 8.5, minH);
    cell(L[0], L[1], y, h, lab, { b: true });
    cell(L[1], L[2], y, h, val, { b: bold });
    y += h;
  });
  const leftBottom = y;

  y = 136;
  const rightRows = [
    ['No.', doc.doc_number, 26],
    ['Date', fmtDate(doc.issue_date), 25],
    ['Ref', doc.ref_no || refText, 26],
    ['Total Amount', `Rs. ${inrShort(advance)}/-\n(Excl. GST)`, 49],
    ...(doc.project_code ? [['AiC Code', doc.project_code, 25]] : []),
    ...(doc.po_number ? [['PO No.', doc.po_number, 25]] : []),
  ];
  rightRows.forEach(([lab, val, minH]) => {
    const h = fits(Rt[2] - Rt[1], val, 8.5, minH);
    cell(Rt[0], Rt[1], y, h, lab, { b: true });
    cell(Rt[1], Rt[2], y, h, val);
    y += h;
  });
  y = Math.max(leftBottom, y) + 22;

  // ── Item, sub total and grand total
  const C = [86, 128, 350, 421, 483, 557]; // Sr No | Description | Rate | GST % | Amount
  const GREY = [242, 242, 242];
  cell(C[0], C[1], y, 26, 'Sr No', { b: true, a: 'center', fill: GREY });
  cell(C[1], C[2], y, 26, 'Description', { b: true, a: 'center', fill: GREY });
  cell(C[2], C[3], y, 26, 'Rate', { b: true, a: 'center', fill: GREY });
  cell(C[3], C[4], y, 26, 'GST %', { b: true, a: 'center', fill: GREY });
  cell(C[4], C[5], y, 26, 'Amount', { b: true, a: 'center', fill: GREY });
  y += 26;

  const scope = (doc.project_items || []).map(l => l.description).filter(Boolean);
  const description = scope.length
    ? scope.join('\n')
    : String((doc.items || [])[0]?.description || 'Advance').replace(/^Advance \([^)]*\):\s*/, '');
  const itemH = fits(C[2] - C[1], description, 8.5, 40);
  cell(C[0], C[1], y, itemH, '1', { a: 'center' });
  cell(C[1], C[2], y, itemH, description);
  cell(C[2], C[3], y, itemH, inr(advance), { a: 'right' });
  cell(C[3], C[4], y, itemH, 'Nil', { a: 'center' });
  cell(C[4], C[5], y, itemH, inr(advance), { a: 'right' });
  y += itemH;
  for (let i = 0; i < 5; i++) cell(C[i], C[i + 1], y, 14); // blank row, as on the company proforma
  y += 14;

  const totalRow = (label, value, bold) => {
    cell(C[0], C[1], y, 26); cell(C[1], C[2], y, 26); cell(C[2], C[3], y, 26);
    cell(C[3], C[4], y, 26, label, { b: true });
    cell(C[4], C[5], y, 26, value, { a: 'right', b: bold });
    y += 26;
  };
  totalRow('Sub Total', inr(advance));
  totalRow('GST Amount', 'Nil');
  totalRow('Grand Total', inr(advance), true);
  y += 20;

  // ── Detail of taxes
  const T = [82, 202, 321, 415];
  cell(T[0], T[3], y, 23, 'Detail of Taxes', { b: true });
  y += 23;
  cell(T[0], T[1], y, 23, 'Taxable Value', { b: true, a: 'center' });
  cell(T[1], T[2], y, 23, 'GST', { b: true, a: 'center' });
  cell(T[2], T[3], y, 23, 'Total', { b: true, a: 'center' });
  y += 23;
  cell(T[0], T[1], y, 25, inr(advance), { a: 'right' });
  cell(T[1], T[2], y, 25, 'Nil', { a: 'center' });
  cell(T[2], T[3], y, 25, inr(advance), { a: 'right', b: true });
  y += 25 + 22;

  // ── Payment term, notes, signature
  const term = doc.payment_terms || (projectValue > 0
    ? `${pctText(pct)}% Advance on Total Contract Value of Rs. ${inrShort(projectValue)}/- (Advance Rs. ${inrShort(advance)}/-; GST on the full contract value is charged in the final invoice).`
    : `Advance of Rs. ${inrShort(advance)}/-. GST is charged in the final invoice.`);
  const para = (heading, body) => {
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    const headW = pdf.getTextWidth(`${heading} `);
    pdf.setFont('helvetica', 'normal');
    const lines = pdf.splitTextToSize(String(body).replace(/\r\n/g, '\n'), 557 - 74 - headW);
    pdf.setFont('helvetica', 'bold');
    pdf.text(heading, 74, y);
    pdf.setFont('helvetica', 'normal');
    lines.forEach((l, i) => pdf.text(l, 74 + headW, y + i * 11));
    y += lines.length * 11 + 6;
  };
  para('Payment Term:', term);
  if (doc.notes) para('Notes:', doc.notes);

  // Signature sits above the footer; start a new page if the notes ran long
  if (y + 56 > 728) { pdf.addPage('letter'); letterhead(); y = 80; }
  pdf.addImage(SIGNATURE, 'PNG', 74, y, 132, 52);

  return pdf;
}
