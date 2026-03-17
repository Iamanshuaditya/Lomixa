import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Download, Printer, FileText, Building2, Stethoscope, Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Invoice } from '@/types';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, cn, getStatusColor } from '@/lib/utils';

interface Props {
  invoice: Invoice | null;
  onClose: () => void;
}

export function InvoiceDetailModal({ invoice, onClose }: Props) {
  const { getUserById, getOrganization, bookings } = useStore();
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  if (!invoice) return null;

  const doctor = getUserById(invoice.doctorId);
  const hospital = invoice.hospitalId ? getOrganization(invoice.hospitalId) : null;
  const booking = bookings.find(b => b.id === invoice.bookingId);
  const rep = booking ? getUserById(booking.repId) : null;
  const org = booking?.organizationId ? getOrganization(booking.organizationId) : null;

  const statusIcons = {
    paid: <CheckCircle className="w-5 h-5 text-emerald-500" />,
    pending: <Clock className="w-5 h-5 text-amber-500" />,
    overdue: <AlertTriangle className="w-5 h-5 text-red-500" />,
  };

  const handleDownload = () => {
    const content = printRef.current;
    if (!content) return;

    // Build a standalone HTML invoice for download
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${invoice.invoiceNumber} - LOMIXA Invoice</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1e293b; padding: 40px; max-width: 800px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 2px solid #0ea5e9; }
    .logo { font-size: 28px; font-weight: 800; background: linear-gradient(135deg, #0ea5e9, #06b6d4); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .logo-sub { font-size: 11px; color: #94a3b8; margin-top: 4px; }
    .invoice-title { text-align: right; }
    .invoice-title h1 { font-size: 32px; font-weight: 700; color: #0ea5e9; }
    .invoice-title p { font-size: 13px; color: #64748b; margin-top: 4px; }
    .status { display: inline-block; padding: 4px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .status-paid { background: #d1fae5; color: #065f46; }
    .status-pending { background: #fef3c7; color: #92400e; }
    .status-overdue { background: #fee2e2; color: #991b1b; }
    .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
    .party h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; margin-bottom: 8px; font-weight: 600; }
    .party p { font-size: 14px; color: #475569; line-height: 1.6; }
    .party .name { font-weight: 600; color: #1e293b; font-size: 15px; }
    .details { margin-bottom: 40px; }
    .details-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
    .detail-item label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; font-weight: 600; display: block; margin-bottom: 4px; }
    .detail-item p { font-size: 14px; color: #1e293b; font-weight: 500; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
    th { text-align: left; padding: 12px 16px; background: #f8fafc; border-bottom: 2px solid #e2e8f0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; }
    td { padding: 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #475569; }
    .total-row td { font-weight: 700; font-size: 16px; color: #1e293b; border-top: 2px solid #e2e8f0; border-bottom: none; background: #f8fafc; }
    .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 12px; }
    .notes { background: #f8fafc; border-radius: 8px; padding: 16px; margin-bottom: 30px; }
    .notes h4 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; margin-bottom: 8px; font-weight: 600; }
    .notes p { font-size: 13px; color: #475569; line-height: 1.6; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">LOMIXA</div>
      <div class="logo-sub">Healthcare Visit Management Platform</div>
    </div>
    <div class="invoice-title">
      <h1>INVOICE</h1>
      <p>${invoice.invoiceNumber}</p>
      <div style="margin-top: 8px;">
        <span class="status status-${invoice.status}">${invoice.status}</span>
      </div>
    </div>
  </div>

  <div class="parties">
    <div class="party">
      <h3>Billed To</h3>
      <p class="name">${org ? org.name : 'N/A'}</p>
      ${org ? `<p>${org.address}</p><p>${org.city}, ${org.country}</p><p>${org.email}</p>` : ''}
    </div>
    <div class="party">
      <h3>Service Provider</h3>
      <p class="name">${doctor ? `${doctor.title || ''} ${doctor.firstName} ${doctor.lastName}` : 'N/A'}</p>
      ${hospital ? `<p>${hospital.name}</p><p>${hospital.address}</p><p>${hospital.city}, ${hospital.country}</p>` : ''}
    </div>
  </div>

  <div class="details">
    <div class="details-grid">
      <div class="detail-item">
        <label>Invoice Date</label>
        <p>${invoice.issuedDate}</p>
      </div>
      <div class="detail-item">
        <label>Payment Date</label>
        <p>${invoice.paidDate || 'Unpaid'}</p>
      </div>
      <div class="detail-item">
        <label>Visit Type</label>
        <p>${booking ? booking.visitType.charAt(0).toUpperCase() + booking.visitType.slice(1) : 'Consultation'}</p>
      </div>
      <div class="detail-item">
        <label>Visit Date</label>
        <p>${booking ? booking.date : 'N/A'}</p>
      </div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Duration</th>
        <th>Rate</th>
        <th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${invoice.description}</td>
        <td>${booking ? booking.duration + ' min' : '30 min'}</td>
        <td>${formatCurrency(invoice.amount)}</td>
        <td style="text-align:right">${formatCurrency(invoice.amount)}</td>
      </tr>
      <tr class="total-row">
        <td colspan="3" style="text-align:right">Total</td>
        <td style="text-align:right">${formatCurrency(invoice.amount)}</td>
      </tr>
    </tbody>
  </table>

  ${booking?.consultationNotes ? `
  <div class="notes">
    <h4>Consultation Notes</h4>
    <p>${booking.consultationNotes}</p>
  </div>
  ` : ''}

  <div class="footer">
    <p>This invoice was generated by LOMIXA Healthcare Visit Management Platform</p>
    <p style="margin-top: 4px;">For questions, contact support@lomixa.com</p>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invoice.invoiceNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('success', 'Invoice Downloaded', `${invoice.invoiceNumber} saved successfully`);
  };

  const handlePrint = () => {
    // Open print-friendly version in new window
    const content = printRef.current;
    if (!content) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>${invoice.invoiceNumber}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: system-ui, sans-serif; padding: 40px; color: #1e293b; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0ea5e9; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 24px; font-weight: 800; color: #0ea5e9; }
        h1 { font-size: 28px; color: #0ea5e9; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
        .label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #f1f5f9; padding: 10px; text-align: left; font-size: 11px; text-transform: uppercase; }
        td { padding: 12px 10px; border-bottom: 1px solid #f1f5f9; }
        .total td { font-weight: 700; border-top: 2px solid #e2e8f0; }
      </style></head><body>
        <div class="header"><div><div class="logo">LOMIXA</div><small>Healthcare Visit Management</small></div><div style="text-align:right"><h1>INVOICE</h1><p>${invoice.invoiceNumber}</p><p style="margin-top:8px;text-transform:uppercase;font-weight:600">${invoice.status}</p></div></div>
        <div class="grid"><div><div class="label">Billed To</div><strong>${org?.name || 'N/A'}</strong><br>${org ? `${org.city}, ${org.country}` : ''}</div><div><div class="label">Provider</div><strong>${doctor ? `${doctor.title || ''} ${doctor.firstName} ${doctor.lastName}` : ''}</strong><br>${hospital?.name || ''}</div></div>
        <div class="grid"><div><div class="label">Issue Date</div>${invoice.issuedDate}</div><div><div class="label">Payment Date</div>${invoice.paidDate || 'Unpaid'}</div></div>
        <table><thead><tr><th>Description</th><th>Duration</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td>${invoice.description}</td><td>${booking?.duration || 30} min</td><td style="text-align:right">${formatCurrency(invoice.amount)}</td></tr><tr class="total"><td colspan="2" style="text-align:right">Total</td><td style="text-align:right">${formatCurrency(invoice.amount)}</td></tr></tbody></table>
        <p style="margin-top:40px;color:#94a3b8;font-size:12px;text-align:center">Generated by LOMIXA</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Modal isOpen={!!invoice} onClose={onClose} title="Invoice Details" size="lg">
      <div ref={printRef}>
        {/* Invoice Header */}
        <div className="flex items-start justify-between mb-6 pb-6 border-b-2 border-primary-500">
          <div>
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-primary-600 to-cyan-600 bg-clip-text text-transparent">LOMIXA</h2>
            <p className="text-xs text-slate-400 mt-0.5">Healthcare Visit Management Platform</p>
          </div>
          <div className="text-right">
            <h3 className="text-2xl font-bold text-primary-600">INVOICE</h3>
            <p className="text-sm text-slate-500 mt-1">{invoice.invoiceNumber}</p>
            <div className="mt-2">
              <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border', getStatusColor(invoice.status))}>
                {statusIcons[invoice.status]}
                {invoice.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Parties */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Billed To</p>
            {org && (
              <div className="space-y-1">
                <p className="font-semibold text-slate-900">{org.name}</p>
                <p className="text-sm text-slate-500">{org.address}</p>
                <p className="text-sm text-slate-500">{org.city}, {org.country}</p>
                <p className="text-sm text-slate-500">{org.email}</p>
              </div>
            )}
            {rep && (
              <div className="flex items-center gap-2 mt-3 p-2 rounded-lg bg-slate-50">
                <Avatar firstName={rep.firstName} lastName={rep.lastName} size="sm" />
                <div>
                  <p className="text-xs font-medium text-slate-700">{rep.firstName} {rep.lastName}</p>
                  <p className="text-xs text-slate-400">Sales Representative</p>
                </div>
              </div>
            )}
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Service Provider</p>
            {doctor && (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Avatar firstName={doctor.firstName} lastName={doctor.lastName} size="sm" />
                  <p className="font-semibold text-slate-900">{doctor.title} {doctor.firstName} {doctor.lastName}</p>
                </div>
                {hospital && (
                  <>
                    <p className="text-sm text-slate-500">{hospital.name}</p>
                    <p className="text-sm text-slate-500">{hospital.address}</p>
                    <p className="text-sm text-slate-500">{hospital.city}, {hospital.country}</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-400 uppercase font-medium">Invoice Date</p>
            <p className="text-sm font-medium text-slate-900 mt-1">{invoice.issuedDate}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-400 uppercase font-medium">Payment Date</p>
            <p className="text-sm font-medium text-slate-900 mt-1">{invoice.paidDate || 'Unpaid'}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-400 uppercase font-medium">Visit Type</p>
            <p className="text-sm font-medium text-slate-900 mt-1 capitalize">{booking?.visitType || 'Consultation'}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-400 uppercase font-medium">Visit Date</p>
            <p className="text-sm font-medium text-slate-900 mt-1">{booking?.date || 'N/A'}</p>
          </div>
        </div>

        {/* Line Items */}
        <div className="rounded-xl border border-slate-200 overflow-hidden mb-6">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-4 py-3">Description</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-4 py-3">Duration</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase px-4 py-3">Rate</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-100">
                <td className="px-4 py-4 text-sm text-slate-700">{invoice.description}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{booking?.duration || 30} min</td>
                <td className="px-4 py-4 text-sm text-slate-700 text-right">{formatCurrency(invoice.amount)}</td>
                <td className="px-4 py-4 text-sm font-semibold text-slate-900 text-right">{formatCurrency(invoice.amount)}</td>
              </tr>
              <tr className="border-t-2 border-slate-200 bg-slate-50">
                <td colSpan={3} className="px-4 py-4 text-sm font-bold text-slate-900 text-right">Total</td>
                <td className="px-4 py-4 text-lg font-bold text-primary-600 text-right">{formatCurrency(invoice.amount)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Consultation Notes */}
        {booking?.consultationNotes && (
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 mb-6">
            <h4 className="text-xs text-blue-500 uppercase tracking-wider font-semibold mb-2">Consultation Notes</h4>
            <p className="text-sm text-blue-800">{booking.consultationNotes}</p>
          </div>
        )}

        {/* Follow-up Actions */}
        {booking?.followUpActions && booking.followUpActions.length > 0 && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 mb-6">
            <h4 className="text-xs text-emerald-500 uppercase tracking-wider font-semibold mb-2">Follow-up Actions</h4>
            <ul className="space-y-1.5">
              {booking.followUpActions.map((action, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-emerald-800">
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> {action}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-slate-200 mt-6">
        <Button onClick={handleDownload}>
          <Download className="w-4 h-4" /> Download Invoice
        </Button>
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="w-4 h-4" /> Print
        </Button>
        {invoice.status === 'pending' && (
          <Button variant="secondary" onClick={() => { toast('success', 'Payment Marked', 'Invoice marked as paid'); onClose(); }}>
            <CheckCircle className="w-4 h-4" /> Mark as Paid
          </Button>
        )}
      </div>
    </Modal>
  );
}
