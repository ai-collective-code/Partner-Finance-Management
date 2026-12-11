import jsPDF from 'jspdf';
import { ESTIMATE_SIGNATURE } from './billingAssets';

// Estimate, laid out like the company's own estimate sheet (ESTIMATE-MYK): an A4 page with a
// spreadsheet-style grid. It has company and customer details on the left, then the estimate
// number and date. Below that come the items, sub total, GST and grand total, the detail of
// taxes, the payment term and the director's signature. There is no letterhead. All numbers
// come from the server; only the CGST/SGST split is worked out here.

const PAGE = 'a4';
const PAGE_H = 841.89;
const COL = [17, 116, 312, 366, 431, 498, 579]; // left edge of each of the six columns, then the right edge
const TOP = 30;
const BOTTOM = PAGE_H - 36;
const ROW = 14.4; // the sheet's standard row height
const SIZE = 9.5; // body text
const LINE = 1.15;
const PAD_X = 3;
const PAD_Y = 2.5;
const MIN_FIT = 6;

// 40000, or 40000.50 when there are paise, as on the company estimate
const plain = (n) => {
  const v = Math.round(Number(n || 0) * 100) / 100;
  return Number.isInteger(v) ? String(v) : v.toFixed(2);
};
const fmtDate = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : '');

export function generateEstimatePdf(doc, company = {}) {
  const pdf = new jsPDF({ unit: 'pt', format: PAGE });
  const items = doc.items || [];
  const gstRate = Number(doc.tax_rate) || 0;
  const taxed = doc.tax_mode !== 'NONE';
  let y = TOP;

  pdf.setDrawColor(0);
  pdf.setTextColor(0);
  pdf.setLineWidth(0.5);

  // A cell: { c: column, span, t: text, b: bold, i: italic, s: size, a: 'left' | 'center' | 'right', fit: shrink to one line }
  const layout = (cell) => {
    const x0 = COL[cell.c];
    const x1 = COL[cell.c + (cell.span || 1)];
    let size = cell.s || SIZE;
    const style = cell.b && cell.i ? 'bolditalic' : cell.b ? 'bold' : cell.i ? 'italic' : 'normal';
    pdf.setFont('helvetica', style);
    pdf.setFontSize(size);
    const t = String(cell.t ?? '').replace(/\r\n/g, '\n');
    if (cell.fit) {
      while (size > MIN_FIT && pdf.getTextWidth(t) > x1 - x0 - PAD_X * 2) { size -= 0.25; pdf.setFontSize(size); }
    }
    const lines = cell.fit ? [t] : pdf.splitTextToSize(t, x1 - x0 - PAD_X * 2);
    return { x0, x1, size, lines, h: lines.length * size * LINE };
  };

  // Text sits at the bottom of its cell, as in the spreadsheet the estimate comes from
  const drawText = (cell, top, h) => {
    if (cell.t === undefined || cell.t === null || cell.t === '') return;
    const m = layout(cell);
    const a = cell.a || 'left';
    const x = a === 'right' ? m.x1 - PAD_X : a === 'center' ? (m.x0 + m.x1) / 2 : m.x0 + PAD_X;
    const last = top + h - PAD_Y - m.size * 0.22;
    m.lines.forEach((l, i) => pdf.text(l, x, last - (m.lines.length - 1 - i) * m.size * LINE, { align: a }));
  };

  const heightOf = (minH, cells) => Math.max(minH, ...cells.filter(c => c.t).map(c => layout(c).h + PAD_Y * 2));

  // One ruled row across the six columns; it grows past minH when its text needs the room.
  // opts.skip: columns drawn without a border. opts.onNewPage: redraws a header after a page break.
  const row = (minH, cells = [], opts = {}) => {
    const h = heightOf(minH, cells);
    if (y + h > BOTTOM) {
      pdf.addPage(PAGE);
      y = TOP;
      if (opts.onNewPage) opts.onNewPage();
    }
    for (let c = 0; c < 6;) {
      const cell = cells.find(k => k.c === c);
      const span = cell?.span || 1;
      if (!(opts.skip || []).includes(c)) pdf.rect(COL[c], y, COL[c + span] - COL[c], h);
      c += span;
    }
    cells.forEach(cell => drawText(cell, y, h));
    const top = y;
    y += h;
    return { top, h };
  };
  const label = (t) => ({ c: 0, t, b: true });
  // A label and its value on the right. A value too long for its cell, like the AiC number,
  // also takes the empty column beside it rather than shrinking.
  const meta = ([t, value]) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(SIZE);
    const wide = pdf.getTextWidth(String(value ?? '')) > COL[5] - COL[4] - PAD_X * 2;
    return [{ c: 3, t, b: true }, { c: 4, span: wide ? 2 : 1, t: value, fit: true }];
  };

  // ── Title
  row(21, [{ c: 1, t: 'ESTIMATE-AIC', b: true, i: true, s: 14, a: 'center' }], { skip: [0] });
  row(ROW);

  // ── Company, customer, estimate number and date. Details the company sheet has no place for
  // (valid until, references, PO, AiC code) fill the empty cells on the right, only when entered.
  // The sheet carries no place of supply, so none is printed.
  const extra = [
    doc.due_date && ['Valid Until', fmtDate(doc.due_date)],
    doc.ref_no && ['Ref No', doc.ref_no],
    doc.ref_date && ['Ref Date', fmtDate(doc.ref_date)],
    doc.po_number && ['PO No.', doc.po_number],
    doc.project_code && ['AiC Code', doc.project_code],
  ].filter(Boolean);
  const nextMeta = () => (extra.length ? meta(extra.shift()) : []);

  row(ROW, [label('Company Name:'), { c: 1, t: String(company.name || 'AI Collective').toUpperCase(), b: true },
    ...meta(['Estimate No.', doc.doc_number])]);
  row(42.6, [label('Address:'), { c: 1, t: company.address }, ...meta(['Date', fmtDate(doc.issue_date)])]);
  row(ROW, [label('GSTIN:'), { c: 1, t: company.gstin }, ...nextMeta()]);
  row(ROW, nextMeta());
  row(15.6, [label('Customer Name:'), { c: 1, t: String(doc.client_name || '').toUpperCase(), b: true, s: 10.5 }, ...nextMeta()]);
  row(42.6, [label('Address:'), { c: 1, t: doc.client_address, s: 10 }, ...nextMeta()]);
  row(15.6, [label('GSTIN:'), { c: 1, t: doc.client_gstin }, ...nextMeta()]);
  while (extra.length) row(ROW, nextMeta());
  row(ROW);

  // ── Items. The empty column after Description holds Qty when a line needs one.
  const showQty = items.some(it => Number(it.qty) !== 1);
  const itemHeader = () => row(ROW, [
    { c: 0, t: 'Sr No', b: true, a: 'center' }, { c: 1, t: 'Description', b: true, a: 'center' },
    ...(showQty ? [{ c: 2, t: 'Qty', b: true, a: 'center' }] : []),
    { c: 3, t: 'Rate', b: true, a: 'center' }, { c: 4, t: 'GST %', b: true, a: 'center' }, { c: 5, t: 'Amount', b: true, a: 'center' },
  ]);
  itemHeader();
  const gstPct = taxed ? `${plain(gstRate)}%` : '-';
  items.forEach((it, i) => row(ROW, [
    { c: 0, t: String(i + 1), a: 'center' },
    { c: 1, t: String(it.description || '') + (it.sac ? `\nSAC: ${it.sac}` : '') },
    ...(showQty ? [{ c: 2, t: plain(it.qty), a: 'center', fit: true }] : []),
    { c: 3, t: plain(it.rate), a: 'right', fit: true },
    { c: 4, t: gstPct, a: 'right', fit: true },
    { c: 5, t: plain(it.amount), a: 'right', fit: true },
  ], { onNewPage: itemHeader }));
  for (let i = items.length; i < 3; i++) row(ROW); // blank rows, as on the company estimate

  // ── Totals
  const total = (t, value) => row(ROW, [{ c: 4, t, b: true }, { c: 5, t: plain(value), b: true, a: 'right', fit: true }]);
  total('Sub Total', doc.subtotal);
  total('GST Amount', doc.tax_amount);
  total('Grand Total', doc.total);
  row(ROW);
  row(15);

  // ── Detail of taxes, kept on one page, with a heavier outline round the figures
  if (taxed) {
    if (y + ROW * 3 + 10 > BOTTOM) { pdf.addPage(PAGE); y = TOP; }
    row(ROW, [{ c: 0, t: 'Detail of Taxes' }]);
    const half = Math.round(Number(doc.tax_amount) * 50) / 100;
    const split = doc.tax_mode === 'CGST_SGST';
    const taxHead = split
      ? [{ c: 2, t: `CGST ${plain(gstRate / 2)}%` }, { c: 3, t: `SGST ${plain(gstRate / 2)}%` }]
      : [{ c: 2, span: 2, t: `IGST ${plain(gstRate)}%`, a: 'center' }];
    const taxVals = split
      ? [{ c: 2, t: plain(half), a: 'center', fit: true }, { c: 3, t: plain(Number(doc.tax_amount) - half), a: 'center', fit: true }]
      : [{ c: 2, span: 2, t: plain(doc.tax_amount), a: 'center', fit: true }];
    const head = row(ROW, [{ c: 1, t: 'Taxable Value' }, ...taxHead, { c: 4, t: 'Total' }]);
    const vals = row(ROW, [{ c: 1, t: plain(doc.subtotal), a: 'center', fit: true }, ...taxVals,
      { c: 4, t: plain(doc.total), a: 'center', fit: true }]);
    pdf.setLineWidth(1.1);
    pdf.rect(COL[0], head.top, COL[6] - COL[0], vals.top + vals.h - head.top);
    pdf.setLineWidth(0.5);
  }

  // ── Payment term and notes (no ruling), then the signature
  const note = (heading, body) => {
    if (!body) return;
    row(ROW, [{ c: 0, t: heading }, { c: 1, span: 5, t: body }], { skip: [0, 1] });
  };
  note('Payment Term:-', doc.payment_terms);
  note('Notes:-', doc.notes);

  const sigW = 146;
  const sigH = sigW * 100 / 271;
  if (y + 10 + sigH > BOTTOM) { pdf.addPage(PAGE); y = TOP; }
  pdf.addImage(ESTIMATE_SIGNATURE, 'PNG', COL[0] + 4, y + 10, sigW, sigH);

  return pdf;
}
