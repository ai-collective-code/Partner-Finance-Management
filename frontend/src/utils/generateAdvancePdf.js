import jsPDF from 'jspdf';
import { AIC_LOGO, BHARAT_LOGO, SIGNATURE } from './billingAssets';

// The company's proforma layout (PI-2026/031): letter page, AiC logo top right, company and
// customer on the left, number / date / ref / total on the right, the item lines, sub total, tax
// and grand total, detail of taxes, payment term, signature, and the Bharat Content Fireworks footer.
//
// Used for two documents:
//   - a Proforma Invoice (doc_type PI): the items as entered, with the GST chosen on the form
//     (IGST, or CGST + SGST), the total marked "Tax Included", as on the company proforma;
//   - an advance Tax Invoice (stage ADVANCE): one line for the part billed now. It carries no GST;
//     GST on the full value is charged in the final invoice.
// All numbers come from the server; only the CGST/SGST split is worked out here.

const PAGE_W = 612;
const BORDER = 0.75;
const PINK_WASH = [253, 233, 249]; // the light pink mark behind the tables on the letterhead
const BODY_BOTTOM = 744; // the signature has to end above the footer line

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
  const isProforma = doc.doc_type === 'PI';
  const taxed = isProforma && doc.tax_mode !== 'NONE';
  const split = taxed && doc.tax_mode === 'CGST_SGST';
  const gstRate = Number(doc.tax_rate) || 0;
  const subtotal = Number(doc.subtotal) || 0;
  const taxAmount = Number(doc.tax_amount) || 0;
  const grand = Number(doc.total) || 0;
  const projectValue = Number(doc.project_value) || 0;
  const pct = !isProforma && projectValue > 0 ? (grand / projectValue) * 100 : null;
  const refText = doc.ref_no || (isProforma ? '' : pct !== null ? `${pctText(pct)}% Advance` : 'Advance');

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
    ['Ref', refText, 26],
    ['Total Amount', `Rs. ${inrShort(grand)}/-\n${taxed ? '(Tax Included)' : '(Excl. GST)'}`, 49],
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

  // A new page keeps the letterhead; the tables carry on below it
  const ensure = (h) => {
    if (y + h <= BODY_BOTTOM) return;
    pdf.addPage('letter');
    letterhead();
    y = 80;
  };

  // ── Items, sub total, tax and grand total
  const C = [86, 128, 350, 421, 483, 557]; // Sr No | Description | Rate | GST % | Amount
  const GREY = [242, 242, 242];
  cell(C[0], C[1], y, 26, 'Sr No', { b: true, a: 'center', fill: GREY });
  cell(C[1], C[2], y, 26, 'Description', { b: true, a: 'center', fill: GREY });
  cell(C[2], C[3], y, 26, 'Rate', { b: true, a: 'center', fill: GREY });
  cell(C[3], C[4], y, 26, 'GST %', { b: true, a: 'center', fill: GREY });
  cell(C[4], C[5], y, 26, 'Amount', { b: true, a: 'center', fill: GREY });
  y += 26;

  // What the item lines say. A proforma lists the items as entered; an advance is one line for
  // the part billed now, described by the project's own scope.
  let lines;
  if (isProforma) {
    const gstText = !taxed ? 'Nil' : split ? `${pctText(gstRate / 2)}% + ${pctText(gstRate / 2)}%` : `${pctText(gstRate)}%`;
    lines = (doc.items || []).map(it => ({
      description: String(it.description || '')
        + (it.sac ? `\nSAC: ${it.sac}` : '')
        + (Number(it.qty) !== 1 ? `\nQty: ${pctText(Number(it.qty))}` : ''),
      rate: it.rate,
      gst: gstText,
      amount: it.amount,
    }));
  } else {
    const scope = (doc.project_items || []).map(l => l.description).filter(Boolean);
    lines = [{
      description: scope.length
        ? scope.join('\n')
        : String((doc.items || [])[0]?.description || 'Advance').replace(/^Advance \([^)]*\):\s*/, ''),
      rate: grand,
      gst: 'Nil',
      amount: grand,
    }];
  }
  lines.forEach((l, i) => {
    const h = fits(C[2] - C[1], l.description, 8.5, lines.length === 1 ? 40 : 28);
    ensure(h);
    cell(C[0], C[1], y, h, String(i + 1), { a: 'center' });
    cell(C[1], C[2], y, h, l.description);
    cell(C[2], C[3], y, h, inr(l.rate), { a: 'right' });
    cell(C[3], C[4], y, h, l.gst, { a: 'center' });
    cell(C[4], C[5], y, h, inr(l.amount), { a: 'right' });
    y += h;
  });
  ensure(14 + 26 * 4);
  for (let i = 0; i < 5; i++) cell(C[i], C[i + 1], y, 14); // blank row, as on the company proforma
  y += 14;

  const totalRow = (label, value, bold) => {
    cell(C[0], C[1], y, 26); cell(C[1], C[2], y, 26); cell(C[2], C[3], y, 26);
    // "CGST Amount" is wider than its cell at the usual size; shrink it to stay on one line
    let size = 8.5;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(size);
    while (size > 6.5 && pdf.getTextWidth(label) > C[4] - C[3] - 10) { size -= 0.25; pdf.setFontSize(size); }
    cell(C[3], C[4], y, 26, label, { b: true, s: size });
    cell(C[4], C[5], y, 26, value, { a: 'right', b: bold });
    y += 26;
  };
  const half = Math.round(taxAmount * 50) / 100;
  totalRow('Sub Total', inr(subtotal));
  if (!taxed) totalRow('GST Amount', 'Nil');
  else if (split) { totalRow('CGST Amount', inr(half)); totalRow('SGST Amount', inr(taxAmount - half)); }
  else totalRow('IGST Amount', inr(taxAmount));
  totalRow('Grand Total', inr(grand), true);
  y += 20;

  // ── Detail of taxes
  ensure(23 * 3 + 25);
  const T = split ? [82, 175, 248, 321, 415] : [82, 202, 321, 415];
  const tCell = (i, top, h, text, opts) => cell(T[i], T[i + 1], top, h, text, opts);
  cell(T[0], T[T.length - 1], y, 23, 'Detail of Taxes', { b: true });
  y += 23;
  if (!taxed) {
    tCell(0, y, 23, 'Taxable Value', { b: true, a: 'center' });
    tCell(1, y, 23, 'GST', { b: true, a: 'center' });
    tCell(2, y, 23, 'Total', { b: true, a: 'center' });
    y += 23;
    tCell(0, y, 25, inr(subtotal), { a: 'right' });
    tCell(1, y, 25, 'Nil', { a: 'center' });
    tCell(2, y, 25, inr(grand), { a: 'right', b: true });
  } else if (split) {
    tCell(0, y, 23, 'Taxable Value', { b: true, a: 'center' });
    tCell(1, y, 23, `CGST ${pctText(gstRate / 2)}%`, { b: true, a: 'center' });
    tCell(2, y, 23, `SGST ${pctText(gstRate / 2)}%`, { b: true, a: 'center' });
    tCell(3, y, 23, 'Total', { b: true, a: 'center' });
    y += 23;
    tCell(0, y, 25, inr(subtotal), { a: 'right' });
    tCell(1, y, 25, inr(half), { a: 'right' });
    tCell(2, y, 25, inr(taxAmount - half), { a: 'right' });
    tCell(3, y, 25, inr(grand), { a: 'right', b: true });
  } else {
    tCell(0, y, 23, 'Taxable Value', { b: true, a: 'center' });
    tCell(1, y, 23, `IGST ${pctText(gstRate)}%`, { b: true, a: 'center' });
    tCell(2, y, 23, 'Total', { b: true, a: 'center' });
    y += 23;
    tCell(0, y, 25, inr(subtotal), { a: 'right' });
    tCell(1, y, 25, inr(taxAmount), { a: 'right' });
    tCell(2, y, 25, inr(grand), { a: 'right', b: true });
  }
  y += 25 + 22;

  // ── Payment term, notes, signature
  const term = doc.payment_terms || (isProforma ? '' : projectValue > 0
    ? `${pctText(pct)}% Advance on Total Contract Value of Rs. ${inrShort(projectValue)}/- (Advance Rs. ${inrShort(grand)}/-; GST on the full contract value is charged in the final invoice).`
    : `Advance of Rs. ${inrShort(grand)}/-. GST is charged in the final invoice.`);
  const para = (heading, body) => {
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    const headW = pdf.getTextWidth(`${heading} `);
    pdf.setFont('helvetica', 'normal');
    const wrapped = pdf.splitTextToSize(String(body).replace(/\r\n/g, '\n'), 557 - 74 - headW);
    ensure(wrapped.length * 11 + 6);
    pdf.setFont('helvetica', 'bold');
    pdf.text(heading, 74, y);
    pdf.setFont('helvetica', 'normal');
    wrapped.forEach((l, i) => pdf.text(l, 74 + headW, y + i * 11));
    y += wrapped.length * 11 + 6;
  };
  if (term) para('Payment Term:', term);
  if (doc.notes) para('Notes:', doc.notes);

  // Signature sits above the footer; start a new page if the notes ran long
  ensure(52);
  pdf.addImage(SIGNATURE, 'PNG', 74, y, 132, 52);

  return pdf;
}

export const generateProformaPdf = generateAdvancePdf;
