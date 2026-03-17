import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, DollarSign, Download, CheckCircle, Clock, AlertTriangle, Eye, TrendingUp } from 'lucide-react';
import { useStore } from '@/store';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { InvoiceDetailModal } from '@/components/shared/InvoiceDetailModal';
import { formatCurrency, cn, getStatusColor } from '@/lib/utils';
import { Invoice } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function InvoicesPage() {
  const { currentUser, invoices, bookings } = useStore();
  const { toast } = useToast();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  if (!currentUser) return null;

  const myInvoices = invoices.filter(i => i.doctorId === currentUser.id);
  const paid = myInvoices.filter(i => i.status === 'paid');
  const pending = myInvoices.filter(i => i.status === 'pending');
  const overdue = myInvoices.filter(i => i.status === 'overdue');
  const totalEarnings = paid.reduce((s, i) => s + i.amount, 0);
  const pendingAmount = [...pending, ...overdue].reduce((s, i) => s + i.amount, 0);

  const filtered = statusFilter === 'all' ? myInvoices : myInvoices.filter(i => i.status === statusFilter);

  // Monthly earnings chart data
  const monthlyData: Record<string, number> = {};
  paid.forEach(inv => {
    const month = inv.paidDate ? new Date(inv.paidDate).toLocaleDateString('en', { month: 'short' }) : 'Unknown';
    monthlyData[month] = (monthlyData[month] || 0) + inv.amount;
  });
  const chartData = Object.entries(monthlyData).map(([month, amount]) => ({ month, amount }));

  const handleExportAll = () => {
    const csv = [
      'Invoice #,Description,Amount,Status,Issued Date,Paid Date',
      ...myInvoices.map(inv => `${inv.invoiceNumber},"${inv.description}",${inv.amount},${inv.status},${inv.issuedDate},${inv.paidDate || 'N/A'}`)
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lomixa-invoices.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('success', 'Exported', 'Invoice summary downloaded as CSV');
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Invoices</h1>
          <p className="text-slate-500 mt-1">Track your earnings and payment status</p>
        </div>
        <Button variant="outline" onClick={handleExportAll}>
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Earnings" value={formatCurrency(totalEarnings)} icon={<DollarSign className="w-5 h-5" />} color="emerald" trend={{ value: `${paid.length} invoices`, positive: true }} />
        <StatCard label="Pending" value={formatCurrency(pendingAmount)} icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard label="Paid" value={paid.length} icon={<CheckCircle className="w-5 h-5" />} color="blue" />
        <StatCard label="Overdue" value={overdue.length} icon={<AlertTriangle className="w-5 h-5" />} color="rose" />
      </div>

      {/* Earnings Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-500" /> Earnings Overview
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={v => `$${v}`} />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Bar dataKey="amount" fill="url(#earningsGrad)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: 'All', count: myInvoices.length },
          { key: 'paid', label: 'Paid', count: paid.length },
          { key: 'pending', label: 'Pending', count: pending.length },
          { key: 'overdue', label: 'Overdue', count: overdue.length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer',
              statusFilter === tab.key
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            )}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Invoice Table */}
      {filtered.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Invoice #</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Description</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Amount</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Issued</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Paid</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv, i) => (
                <motion.tr
                  key={inv.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setSelectedInvoice(inv)}
                  className="border-t border-slate-100 hover:bg-primary-50/30 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 text-sm font-medium text-primary-600">{inv.invoiceNumber}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 max-w-[250px] truncate">{inv.description}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-900">{formatCurrency(inv.amount)}</td>
                  <td className="px-6 py-4">
                    <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium border', getStatusColor(inv.status))}>{inv.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{inv.issuedDate}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{inv.paidDate || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedInvoice(inv); }}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={(e) => {
                        e.stopPropagation();
                        // Quick download
                        setSelectedInvoice(inv);
                      }}>
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={<FileText className="w-8 h-8" />} title="No invoices found" description={statusFilter !== 'all' ? 'Try a different filter' : 'Invoices will appear here after completed consultations'} />
      )}

      {/* Invoice Detail Modal */}
      <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
