import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import courgetteFontUrl from '../assets/fonts/Courgette-Regular.ttf?url';
import type { Order } from '../types';

let cachedCourgetteBase64: string | null = null;

async function getCourgetteFontBase64(): Promise<string | null> {
  if (cachedCourgetteBase64) return cachedCourgetteBase64;
  if (typeof fetch === 'undefined') return null;
  try {
    const res = await fetch(courgetteFontUrl);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    cachedCourgetteBase64 = btoa(binary);
    return cachedCourgetteBase64;
  } catch {
    return null;
  }
}

function getPaymentLabel(method: Order['paymentMethod']): string {
  switch (method) {
    case 'card':
      return 'Carte bancaire (Visa / Mastercard)';
    case 'edinar':
      return 'e-Dinar / Paiement Mobile';
    default:
      return 'Paiement à la livraison';
  }
}

export function buildTransactionRef(order: Order): string {
  return `TXN-${order.orderNumber.replace('ORD-', '')}-${order.id.slice(-4).toUpperCase()}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatOrderDate(createdAt: string): string {
  return new Date(createdAt).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function createReceiptPdfDoc(order: Order, transactionRef?: string): Promise<jsPDF> {
  const txn = transactionRef || buildTransactionRef(order);
  const formattedDate = formatOrderDate(order.createdAt);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const courgetteBase64 = await getCourgetteFontBase64();
  let hasCourgette = false;
  if (courgetteBase64) {
    doc.addFileToVFS('Courgette-Regular.ttf', courgetteBase64);
    doc.addFont('Courgette-Regular.ttf', 'Courgette', 'normal');
    hasCourgette = true;
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Soft cream page background accent
  doc.setFillColor(250, 245, 238);
  doc.rect(0, 0, pageWidth, 297, 'F');

  // Main white paper card
  doc.setFillColor(255, 253, 249);
  doc.setDrawColor(230, 216, 200);
  doc.roundedRect(margin - 3, 10, contentWidth + 6, 277, 4, 4, 'FD');

  // Burgundy Header Banner
  doc.setFillColor(94, 29, 22); // #5E1D16
  doc.roundedRect(margin - 3, 10, contentWidth + 6, 34, 4, 4, 'F');
  doc.rect(margin - 3, 30, contentWidth + 6, 14, 'F'); // square bottom edge

  // Terracotta accent stripe under header
  doc.setFillColor(154, 63, 35); // #9A3F23
  doc.rect(margin - 3, 44, contentWidth + 6, 1.8, 'F');

  // Brand Title (Left)
  doc.setTextColor(250, 245, 238);
  if (hasCourgette) {
    doc.setFont('Courgette', 'normal');
    doc.setFontSize(26);
  } else {
    doc.setFont('times', 'bolditalic');
    doc.setFontSize(24);
  }
  doc.text('Artisan.tn', margin + 4, 27);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(235, 216, 197);
  doc.text("L'artisanat tunisien en ligne", margin + 4, 34);

  // Receipt Header Metadata (Right)
  doc.setTextColor(235, 216, 197);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('REÇU DE PAIEMENT', pageWidth - margin - 4, 22, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(13);
  doc.text(order.orderNumber, pageWidth - margin - 4, 30, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(235, 216, 197);
  doc.text(formattedDate, pageWidth - margin - 4, 37, { align: 'right' });

  // Client & Transaction Info Card
  const cardTop = 53;
  doc.setFillColor(250, 245, 238); // #FAF5EE
  doc.setDrawColor(230, 216, 200);
  doc.roundedRect(margin, cardTop, contentWidth, 38, 3, 3, 'FD');

  // Left: Client
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(110, 86, 75);
  doc.text('CLIENT & LIVRAISON', margin + 5, cardTop + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(43, 24, 16);
  doc.text(order.customerName, margin + 5, cardTop + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(78, 56, 46);
  const addressLine = `${order.shippingAddress.address}, ${order.shippingAddress.city} ${
    order.shippingAddress.postalCode || ''
  }`.trim();
  doc.text(doc.splitTextToSize(addressLine, 82), margin + 5, cardTop + 20);
  doc.text(`Tél : ${order.shippingAddress.phone}`, margin + 5, cardTop + 31);

  // Right: Payment & Transaction
  const rightColX = pageWidth - margin - 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(110, 86, 75);
  doc.text('DÉTAILS DE TRANSACTION', rightColX, cardTop + 7, { align: 'right' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(43, 24, 16);
  doc.text(txn, rightColX, cardTop + 14, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(78, 56, 46);
  doc.text(getPaymentLabel(order.paymentMethod), rightColX, cardTop + 20, { align: 'right' });

  doc.text(
    order.deliveryMethod === 'pickup' ? 'Mode : Retrait en magasin' : 'Mode : Livraison à domicile',
    rightColX,
    cardTop + 26,
    { align: 'right' }
  );

  // Paid Badge
  doc.setFillColor(232, 243, 236); // #E8F3EC
  doc.roundedRect(rightColX - 38, cardTop + 29, 38, 6.5, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 107, 69); // #1E6B45
  doc.text(
    order.paymentMethod === 'cod' ? 'COMMANDE CONFIRMÉE' : 'PAIEMENT ACCEPTÉ',
    rightColX - 19,
    cardTop + 33.4,
    { align: 'center' }
  );

  // Items Table
  autoTable(doc, {
    startY: cardTop + 46,
    margin: { left: margin, right: margin },
    head: [['Article', 'Artisan', 'Qté', 'Prix unit.', 'Total']],
    body: order.items.map((item) => [
      item.name,
      item.artisanName,
      String(item.quantity),
      `${item.price} DT`,
      `${item.price * item.quantity} DT`,
    ]),
    styles: {
      font: 'helvetica',
      fontSize: 9,
      textColor: [43, 24, 16],
      cellPadding: { top: 4, right: 4, bottom: 4, left: 4 },
      lineColor: [239, 228, 214],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [94, 29, 22],
      textColor: [250, 245, 238],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: [250, 245, 238],
    },
    columnStyles: {
      0: { cellWidth: 62, fontStyle: 'bold' },
      1: { cellWidth: 46, textColor: [110, 86, 75] },
      2: { halign: 'center', cellWidth: 16 },
      3: { halign: 'right', cellWidth: 28 },
      4: { halign: 'right', cellWidth: 28, fontStyle: 'bold' },
    },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 155;

  // Summary Box (Bottom Right)
  const summaryWidth = 76;
  const summaryX = pageWidth - margin - summaryWidth;
  const summaryY = Math.min(finalY + 8, 230);

  doc.setFillColor(250, 245, 238);
  doc.setDrawColor(230, 216, 200);
  doc.roundedRect(summaryX, summaryY, summaryWidth, 32, 3, 3, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(78, 56, 46);
  doc.text('Sous-total', summaryX + 5, summaryY + 8);
  doc.text(`${order.subtotal} DT`, summaryX + summaryWidth - 5, summaryY + 8, { align: 'right' });

  doc.text('Livraison', summaryX + 5, summaryY + 15);
  doc.text(
    order.shippingFee === 0 ? 'Gratuit' : `${order.shippingFee} DT`,
    summaryX + summaryWidth - 5,
    summaryY + 15,
    { align: 'right' }
  );

  doc.setDrawColor(217, 199, 180);
  doc.line(summaryX + 5, summaryY + 19.5, summaryX + summaryWidth - 5, summaryY + 19.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(154, 63, 35); // #9A3F23
  doc.text('Total payé', summaryX + 5, summaryY + 27);
  doc.text(`${order.total} DT`, summaryX + summaryWidth - 5, summaryY + 27, { align: 'right' });

  // Footer Note
  doc.setDrawColor(239, 228, 214);
  doc.line(margin, 267, pageWidth - margin, 267);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(110, 86, 75);
  doc.text(
    'Merci pour votre confiance et votre soutien aux artisans tunisiens.',
    pageWidth / 2,
    274,
    { align: 'center' }
  );
  const restFooterText = ' · Les Berges du Lac, 1053 Tunis · bonjour@artisan.tn · +216 71 100 200';
  if (hasCourgette) {
    doc.setFont('Courgette', 'normal');
    doc.setFontSize(9.5);
  } else {
    doc.setFont('times', 'bolditalic');
    doc.setFontSize(9);
  }
  const brandW = doc.getTextWidth('Artisan.tn');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const restW = doc.getTextWidth(restFooterText);
  const startX = (pageWidth - (brandW + restW)) / 2;

  if (hasCourgette) {
    doc.setFont('Courgette', 'normal');
    doc.setFontSize(9.5);
  } else {
    doc.setFont('times', 'bolditalic');
    doc.setFontSize(9);
  }
  doc.setTextColor(94, 29, 22);
  doc.text('Artisan.tn', startX, 280);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(110, 86, 75);
  doc.text(restFooterText, startX + brandW, 280);

  return doc;
}

function buildPrintableReceiptHtml(
  order: Order,
  transactionRef?: string,
  courgetteBase64?: string | null
): string {
  const txn = escapeHtml(transactionRef || buildTransactionRef(order));
  const formattedDate = escapeHtml(formatOrderDate(order.createdAt));
  const orderNumber = escapeHtml(order.orderNumber);
  const customerName = escapeHtml(order.customerName);
  const addressLine = escapeHtml(
    `${order.shippingAddress.address}, ${order.shippingAddress.city} ${
      order.shippingAddress.postalCode || ''
    }`.trim()
  );
  const phone = escapeHtml(order.shippingAddress.phone);
  const paymentLabel = escapeHtml(getPaymentLabel(order.paymentMethod));
  const deliveryLabel =
    order.deliveryMethod === 'pickup' ? 'Retrait en magasin' : 'Livraison à domicile';
  const badgeLabel = order.paymentMethod === 'cod' ? 'COMMANDE CONFIRMÉE' : 'PAIEMENT ACCEPTÉ';

  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td class="item-name">${escapeHtml(item.name)}</td>
        <td class="item-artisan">${escapeHtml(item.artisanName)}</td>
        <td class="center">${item.quantity}</td>
        <td class="right">${item.price} DT</td>
        <td class="right bold">${item.price * item.quantity} DT</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Reçu ${orderNumber} - Artisan.tn</title>
  ${
    courgetteBase64
      ? `<style>@font-face { font-family: "Courgette"; src: url("data:font/ttf;base64,${courgetteBase64}") format("truetype"); font-weight: 400; font-style: normal; }</style>`
      : '<link href="https://fonts.googleapis.com/css2?family=Courgette&display=swap" rel="stylesheet" />'
  }
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #2B1810;
      background: #FFFDF9;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      border: 1px solid #E6D8C8;
      border-radius: 12px;
      overflow: hidden;
      background: #FFFDF9;
    }
    .header {
      background: #5E1D16;
      color: #FAF5EE;
      padding: 20px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 4px solid #9A3F23;
    }
    .brand {
      font-family: "Courgette", Georgia, cursive;
      font-weight: 400;
      font-size: 27px;
      margin: 0;
    }
    .brand-inline {
      font-family: "Courgette", Georgia, cursive;
      color: #5E1D16;
    }
    .brand-sub {
      font-size: 11px;
      color: #EBD8C5;
      margin: 2px 0 0;
    }
    .meta { text-align: right; }
    .meta-tag { font-size: 10px; font-weight: 700; color: #EBD8C5; letter-spacing: 0.08em; }
    .meta-num { font-family: monospace; font-size: 16px; font-weight: 700; color: #FFF; margin: 3px 0; }
    .meta-date { font-size: 11px; color: #EBD8C5; }
    .body { padding: 20px 24px; }
    .info-box {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      background: #FAF5EE;
      border: 1px solid #E6D8C8;
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 18px;
      font-size: 12px;
    }
    .info-label {
      font-size: 10px;
      font-weight: 700;
      color: #6E564B;
      letter-spacing: 0.05em;
      margin-bottom: 6px;
    }
    .info-title { font-weight: 700; font-size: 14px; margin-bottom: 4px; }
    .info-line { color: #4E382E; margin: 2px 0; }
    .right-box { text-align: right; }
    .badge {
      display: inline-block;
      margin-top: 6px;
      padding: 4px 10px;
      border-radius: 6px;
      background: #E8F3EC;
      color: #1E6B45;
      font-size: 10px;
      font-weight: 700;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 18px;
    }
    th {
      background: #5E1D16;
      color: #FAF5EE;
      text-align: left;
      padding: 8px 10px;
      font-size: 11px;
    }
    td {
      padding: 8px 10px;
      border-bottom: 1px solid #EFE4D6;
    }
    tbody tr:nth-child(even) { background: #FAF5EE; }
    .item-name { font-weight: 700; }
    .item-artisan { color: #6E564B; }
    .center { text-align: center; }
    .right { text-align: right; }
    .bold { font-weight: 700; }
    .summary-wrap { display: flex; justify-content: flex-end; margin-bottom: 24px; }
    .summary {
      width: 240px;
      background: #FAF5EE;
      border: 1px solid #E6D8C8;
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 12px;
    }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 6px; color: #4E382E; }
    .summary-total {
      display: flex;
      justify-content: space-between;
      border-top: 1px solid #D9C7B4;
      padding-top: 8px;
      margin-top: 6px;
      font-weight: 700;
      font-size: 15px;
      color: #9A3F23;
    }
    .footer {
      border-top: 1px solid #EFE4D6;
      padding-top: 12px;
      text-align: center;
      font-size: 11px;
      color: #6E564B;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">Artisan.tn</div>
        <div class="brand-sub">L'artisanat tunisien en ligne</div>
      </div>
      <div class="meta">
        <div class="meta-tag">REÇU DE PAIEMENT</div>
        <div class="meta-num">${orderNumber}</div>
        <div class="meta-date">${formattedDate}</div>
      </div>
    </div>
    <div class="body">
      <div class="info-box">
        <div>
          <div class="info-label">CLIENT & LIVRAISON</div>
          <div class="info-title">${customerName}</div>
          <div class="info-line">${addressLine}</div>
          <div class="info-line">Tél : ${phone}</div>
        </div>
        <div class="right-box">
          <div class="info-label">DÉTAILS DE TRANSACTION</div>
          <div class="info-title" style="font-family:monospace;font-size:12px;">${txn}</div>
          <div class="info-line">${paymentLabel}</div>
          <div class="info-line">Mode : ${deliveryLabel}</div>
          <div class="badge">${badgeLabel}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Article</th>
            <th>Artisan</th>
            <th class="center">Qté</th>
            <th class="right">Prix unit.</th>
            <th class="right">Total</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div class="summary-wrap">
        <div class="summary">
          <div class="summary-row"><span>Sous-total</span><span>${order.subtotal} DT</span></div>
          <div class="summary-row"><span>Livraison</span><span>${
            order.shippingFee === 0 ? 'Gratuit' : `${order.shippingFee} DT`
          }</span></div>
          <div class="summary-total"><span>Total payé</span><span>${order.total} DT</span></div>
        </div>
      </div>

      <div class="footer">
        <div>Merci pour votre confiance et votre soutien aux artisans tunisiens.</div>
        <div><span class="brand-inline">Artisan.tn</span> · Les Berges du Lac, 1053 Tunis · bonjour@artisan.tn · +216 71 100 200</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export async function downloadPaymentReceipt(order: Order, transactionRef?: string) {
  const doc = await createReceiptPdfDoc(order, transactionRef);
  doc.save(`recu-paiement-${order.orderNumber}.pdf`);
}

export async function printPaymentReceipt(
  order: Order,
  transactionRef?: string
): Promise<'printed' | 'fallback-pdf'> {
  if (typeof document === 'undefined') {
    return 'fallback-pdf';
  }

  const courgetteBase64 = await getCourgetteFontBase64();
  const html = buildPrintableReceiptHtml(order, transactionRef, courgetteBase64);

  return new Promise<'printed' | 'fallback-pdf'>((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';

    let settled = false;
    let beforePrintFired = false;

    const cleanup = (delay = 0) => {
      window.setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, delay);
    };

    const triggerFallback = async () => {
      if (settled) return;
      settled = true;
      cleanup(0);
      const doc = await createReceiptPdfDoc(order, transactionRef);
      doc.autoPrint();
      doc.save(`recu-impression-${order.orderNumber}.pdf`);
      resolve('fallback-pdf');
    };

    iframe.onload = () => {
      const win = iframe.contentWindow;
      if (!win) {
        triggerFallback();
        return;
      }

      const markPrinted = () => {
        beforePrintFired = true;
      };

      const onAfterPrint = () => {
        cleanup(300);
      };

      win.addEventListener('beforeprint', markPrinted, { once: true });
      win.addEventListener('afterprint', onAfterPrint, { once: true });

      try {
        win.focus();
        win.print();
      } catch {
        triggerFallback();
        return;
      }

      // Sandboxed preview iframes without 'allow-modals' ignore print() synchronously
      // without firing 'beforeprint'. Detect this and trigger an auto-print PDF download.
      window.setTimeout(() => {
        if (settled) return;
        if (beforePrintFired) {
          settled = true;
          cleanup(60000);
          resolve('printed');
        } else {
          triggerFallback();
        }
      }, 250);
    };

    iframe.srcdoc = html;
    document.body.appendChild(iframe);
  });
}

