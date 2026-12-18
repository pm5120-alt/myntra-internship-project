function pdf(order) { const esc = x => String(x).replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, '\\$&'); const lines = [order.invoice, 'Order ' + order._id, 'Payment ' + order.paymentMethod + ' / ' + order.paymentStatus, ...order.items.map(i => `${i.name} | ${i.sku} ${i.size} ${i.color} | ${i.quantity} x ${i.price}`), 'Total INR ' + order.total]; const pages = []; for (let i = 0; i < lines.length; i += 45)
    pages.push(lines.slice(i, i + 45)); const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']; const kids = []; for (const lines of pages) {
    const pageId = objs.length + 1, contentId = pageId + 1;
    kids.push(`${pageId} 0 R`);
    const content = 'BT /F1 11 Tf 40 790 Td 16 TL ' + lines.map((x, i) => (i ? 'T* ' : '') + '(' + esc(x) + ') Tj').join('\n') + ' ET';
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`, `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`);
} objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`; let out = '%PDF-1.4\n', offsets = [0]; objs.forEach((o, i) => { offsets.push(Buffer.byteLength(out)); out += `${i + 1} 0 obj\n${o}\nendobj\n`; }); const start = Buffer.byteLength(out); out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`; for (const n of offsets.slice(1))
    out += String(n).padStart(10, '0') + ' 00000 n \n'; out += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`; return Buffer.from(out); }
module.exports = pdf;
