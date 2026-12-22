import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  CustomerSummary,
  Language,
  Transaction,
} from '../types/khata';
import {
  formatDateOnly,
  formatDateTimeDisplay,
  formatINR,
  formatINRPdf,
  normalizeIndianPhone,
} from './formatters';
import { triggerBlobDownload } from './downloadHelper';

export type WhatsAppMessageMode = 'reminder' | 'balance' | 'statement';

export function buildWhatsAppMessage(params: {
  customer: CustomerSummary;
  transactions: Transaction[];
  mode: WhatsAppMessageMode;
  msgLang: Language;
  businessName: string;
}): string {
  const { customer, transactions, mode, msgLang, businessName } = params;
  const absBal = formatINR(Math.abs(customer.balance));
  const recent = [...transactions]
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime))
    .slice(0, 6);

  if (msgLang === 'hi') {
    if (mode === 'reminder') {
      if (customer.balance > 0) {
        return `नमस्ते ${customer.name} जी,\n\n*${businessName}* की ओर से विनम्र निवेदन है कि आपके खाते में *${absBal}* की राशि बकाया (उधार) है।\n\nकृपया समय निकालकर भुगतान करने की कृपा करें।\nधन्यवाद!\n— ${businessName} (राहुल खाता बुक)`;
      }
      return `नमस्ते ${customer.name} जी,\n\n*${businessName}* में आपका खाता अपडेट है। वर्तमान शेष: *${absBal}* (${customer.balance < 0 ? 'एडवांस जमा' : 'हिसाब बराबर'})।\n\nधन्यवाद!`;
    }

    if (mode === 'balance') {
      const status =
        customer.balance > 0
          ? `कुल बकाया (देना है): *${absBal}*`
          : customer.balance < 0
          ? `एडवांस जमा: *${absBal}*`
          : `हिसाब बराबर (*₹0*)`;
      return `*${businessName}* — खाता शेष\nग्राहक: ${customer.name}\nकुल उधार: ${formatINR(customer.totalUdhar)}\nकुल जमा: ${formatINR(customer.totalJama)}\n${status}\n\n— राहुल खाता बुक`;
    }

    const lines = recent.map(
      (tx) =>
        `• ${formatDateOnly(tx.dateTime, 'hi')} | ${tx.type === 'udhar' ? 'उधार (+)' : 'जमा (-)'} ${formatINR(tx.amount)}${tx.description ? ` (${tx.description})` : ''}`
    );
    const balLine =
      customer.balance > 0
        ? `कुल बाकी: *${absBal}*`
        : customer.balance < 0
        ? `एडवांस जमा: *${absBal}*`
        : 'कुल बाकी: *₹0 (बराबर)*';
    return `*${businessName}* — खाता स्टेटमेंट\nग्राहक: ${customer.name} (${customer.phone})\n\nकुल उधार: ${formatINR(customer.totalUdhar)}\nकुल जमा: ${formatINR(customer.totalJama)}\n${balLine}\n\nहाल के लेन-देन:\n${lines.length ? lines.join('\n') : 'कोई लेन-देन नहीं'}\n\n— राहुल खाता बुक`;
  }

  // English templates
  if (mode === 'reminder') {
    if (customer.balance > 0) {
      return `Hello ${customer.name},\n\nThis is a gentle payment reminder from *${businessName}*. Your pending balance is *${absBal}*.\n\nKindly clear the due amount at your convenience.\nThank you!\n— ${businessName} (Rahul Khata Book)`;
    }
    return `Hello ${customer.name},\n\nYour ledger account with *${businessName}* is up to date. Current balance: *${absBal}* (${customer.balance < 0 ? 'Advance credit' : 'Settled'}).\n\nThank you!`;
  }

  if (mode === 'balance') {
    const status =
      customer.balance > 0
        ? `Net Pending Due: *${absBal}*`
        : customer.balance < 0
        ? `Advance Balance: *${absBal}*`
        : `Account Settled (*₹0*)`;
    return `*${businessName}* — Balance Update\nCustomer: ${customer.name}\nTotal Udhar: ${formatINR(customer.totalUdhar)}\nTotal Jama: ${formatINR(customer.totalJama)}\n${status}\n\n— Rahul Khata Book`;
  }

  const lines = recent.map(
    (tx) =>
      `• ${formatDateOnly(tx.dateTime, 'en')} | ${tx.type === 'udhar' ? 'Udhar (+)' : 'Jama (-)'} ${formatINR(tx.amount)}${tx.description ? ` (${tx.description})` : ''}`
  );
  const balLine =
    customer.balance > 0
      ? `Net Pending Balance: *${absBal}*`
      : customer.balance < 0
      ? `Advance Credit: *${absBal}*`
      : 'Net Balance: *₹0 (Settled)*';

  return `*${businessName}* — Account Statement\nCustomer: ${customer.name} (${customer.phone})\n\nTotal Udhar: ${formatINR(customer.totalUdhar)}\nTotal Jama: ${formatINR(customer.totalJama)}\n${balLine}\n\nRecent Entries:\n${lines.length ? lines.join('\n') : 'No entries'}\n\n— Rahul Khata Book`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeIndianPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function exportCustomerStatementPdf(params: {
  customer: CustomerSummary;
  transactions: Transaction[];
  businessName: string;
}): void {
  const { customer, transactions, businessName } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  // Green header band
  doc.setFillColor(21, 128, 61);
  doc.rect(0, 0, 595.28, 86, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('Rahul Khata Book — Account Statement', 40, 38);
  doc.setFontSize(11);
  doc.text(businessName, 40, 60);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 360, 60);

  // Customer info box
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(`Customer: ${customer.name}`, 40, 118);
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Mobile: +91 ${customer.phone}`, 40, 136);
  doc.text(`Address: ${customer.address || '-'}`, 40, 152);

  // Summary metrics
  doc.setFillColor(240, 253, 244);
  doc.roundedRect(40, 170, 515, 58, 6, 6, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(9);
  doc.text('TOTAL UDHAR (GIVEN)', 56, 190);
  doc.text('TOTAL JAMA (RECEIVED)', 230, 190);
  doc.text('NET BALANCE', 410, 190);

  doc.setFontSize(13);
  doc.setTextColor(185, 28, 28);
  doc.text(formatINRPdf(customer.totalUdhar), 56, 212);
  doc.setTextColor(21, 128, 61);
  doc.text(formatINRPdf(customer.totalJama), 230, 212);
  doc.setTextColor(customer.balance > 0 ? 185 : 21, customer.balance > 0 ? 28 : 128, customer.balance > 0 ? 28 : 61);
  const statusTag = customer.balance > 0 ? '(Due)' : customer.balance < 0 ? '(Advance)' : '(Settled)';
  doc.text(`${formatINRPdf(Math.abs(customer.balance))} ${statusTag}`, 410, 212);

  const sorted = [...transactions].sort((a, b) => a.dateTime.localeCompare(b.dateTime));
  let running = 0;
  const rows = sorted.map((tx) => {
    running += tx.type === 'udhar' ? tx.amount : -tx.amount;
    return [
      formatDateTimeDisplay(tx.dateTime, 'en'),
      tx.description || (tx.type === 'udhar' ? 'Udhar Entry' : 'Payment Received'),
      tx.type === 'udhar' ? formatINRPdf(tx.amount) : '-',
      tx.type === 'jama' ? formatINRPdf(tx.amount) : '-',
      `${formatINRPdf(Math.abs(running))} ${running > 0 ? 'Dr' : running < 0 ? 'Cr' : ''}`,
    ];
  });

  autoTable(doc, {
    startY: 248,
    head: [['Date & Time', 'Description', 'Udhar (+)', 'Jama (-)', 'Running Balance']],
    body: rows.length > 0 ? rows : [['-', 'No transactions recorded', '-', '-', 'Rs. 0']],
    headStyles: { fillColor: [21, 128, 61], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 40, right: 40 },
  });

  const safeName = customer.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const pdfBlob = doc.output('blob');
  triggerBlobDownload(pdfBlob, `${safeName}_Khata_Statement.pdf`);
}

export function exportReportPdf(params: {
  title: string;
  periodLabel: string;
  businessName: string;
  totalUdhar: number;
  totalJama: number;
  netBalance: number;
  rows: Array<{
    date: string;
    customer: string;
    type: string;
    description: string;
    amount: number;
  }>;
}): void {
  const { title, periodLabel, businessName, totalUdhar, totalJama, netBalance, rows } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  doc.setFillColor(21, 128, 61);
  doc.rect(0, 0, 595.28, 82, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(`Rahul Khata Book — ${title}`, 40, 36);
  doc.setFontSize(10);
  doc.text(`${businessName} | Period: ${periodLabel}`, 40, 58);

  doc.setFillColor(240, 253, 244);
  doc.roundedRect(40, 100, 515, 56, 6, 6, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(9);
  doc.text('TOTAL UDHAR', 56, 118);
  doc.text('TOTAL JAMA', 230, 118);
  doc.text('NET PENDING', 410, 118);

  doc.setFontSize(13);
  doc.setTextColor(185, 28, 28);
  doc.text(formatINRPdf(totalUdhar), 56, 140);
  doc.setTextColor(21, 128, 61);
  doc.text(formatINRPdf(totalJama), 230, 140);
  doc.setTextColor(15, 23, 42);
  doc.text(formatINRPdf(netBalance), 410, 140);

  autoTable(doc, {
    startY: 176,
    head: [['Date / Info', 'Customer', 'Type', 'Description', 'Amount']],
    body:
      rows.length > 0
        ? rows.map((r) => [r.date, r.customer, r.type, r.description || '-', formatINRPdf(r.amount)])
        : [['-', 'No entries in this period', '-', '-', 'Rs. 0']],
    headStyles: { fillColor: [21, 128, 61], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 40, right: 40 },
  });

  const pdfBlob = doc.output('blob');
  triggerBlobDownload(pdfBlob, `Rahul_Khata_${title.replace(/\s+/g, '_')}.pdf`);
}

export function exportKhataExcel(params: {
  fileName: string;
  customers: CustomerSummary[];
  transactions: Transaction[];
}): void {
  const { fileName, customers, transactions } = params;
  const customerMap = new Map(customers.map((c) => [c.id, c]));

  const wb = XLSX.utils.book_new();

  const customerRows = customers.map((c) => ({
    Customer: c.name,
    Mobile: c.phone,
    Address: c.address,
    'Total Udhar (INR)': c.totalUdhar,
    'Total Jama (INR)': c.totalJama,
    'Pending Balance (INR)': c.balance,
    Status: c.balance > 0 ? 'Pending Due' : c.balance < 0 ? 'Advance' : 'Settled',
    Transactions: c.transactionCount,
  }));

  const txRows = [...transactions]
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime))
    .map((tx) => ({
      DateTime: formatDateTimeDisplay(tx.dateTime, 'en'),
      Customer: customerMap.get(tx.customerId)?.name ?? 'Unknown',
      Mobile: customerMap.get(tx.customerId)?.phone ?? '',
      Type: tx.type === 'udhar' ? 'Udhar (+)' : 'Jama (-)',
      'Amount (INR)': tx.amount,
      Description: tx.description,
    }));

  const wsCust = XLSX.utils.json_to_sheet(customerRows);
  const wsTx = XLSX.utils.json_to_sheet(txRows);

  XLSX.utils.book_append_sheet(wb, wsCust, 'Customers Summary');
  XLSX.utils.book_append_sheet(wb, wsTx, 'Transactions');

  const wbArray = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const xlsxBlob = new Blob([wbArray], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBlobDownload(xlsxBlob, `${fileName}.xlsx`);
}
