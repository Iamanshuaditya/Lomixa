import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Calendar, DollarSign } from 'lucide-react';
import { useStore } from '@/store';
import { StatCard } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

export function AnalyticsPage() {
  const { currentUser, bookings, users, doctorProfiles, products, invoices } = useStore();
  if (!currentUser) return null;

  const role = currentUser.role;

  // Get relevant bookings based on role
  let relevantBookings = bookings;
  if (role === 'doctor') relevantBookings = bookings.filter(b => b.doctorId === currentUser.id);
  if (role === 'sales_rep') relevantBookings = bookings.filter(b => b.repId === currentUser.id);
  if (role === 'pharma_admin') relevantBookings = bookings.filter(b => b.organizationId === currentUser.organizationId);
  if (role === 'hospital_admin') relevantBookings = bookings.filter(b => b.hospitalId === currentUser.organizationId);

  const completed = relevantBookings.filter(b => b.status === 'completed');
  const pending = relevantBookings.filter(b => b.status === 'pending');
  const cancelled = relevantBookings.filter(b => b.status === 'cancelled');

  // Visit type distribution
  const visitTypeData = ['video', 'in-person', 'voice', 'text'].map(type => ({
    name: type,
    value: relevantBookings.filter(b => b.visitType === type).length,
  })).filter(d => d.value > 0);

  // Status distribution
  const statusData = [
    { name: 'Pending', value: pending.length, color: '#f59e0b' },
    { name: 'Confirmed', value: relevantBookings.filter(b => b.status === 'confirmed').length, color: '#3b82f6' },
    { name: 'Completed', value: completed.length, color: '#10b981' },
    { name: 'Cancelled', value: cancelled.length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // Weekly trend
  const weekData = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 13 + i);
    const ds = d.toISOString().split('T')[0];
    return {
      day: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      total: relevantBookings.filter(b => b.date === ds).length,
      completed: relevantBookings.filter(b => b.date === ds && b.status === 'completed').length,
    };
  });

  // Specialty distribution (for pharma/hospital)
  const specialtyData = (role === 'pharma_admin' || role === 'hospital_admin') ?
    doctorProfiles.reduce<{ name: string; visits: number }[]>((acc, dp) => {
      const count = relevantBookings.filter(b => b.doctorId === dp.userId).length;
      if (count > 0) acc.push({ name: dp.specialty, visits: count });
      return acc;
    }, []) : [];

  // Product discussion frequency
  const productData = products.map(p => ({
    name: p.name.split(' ').slice(0, 2).join(' '),
    mentions: relevantBookings.filter(b => b.productIds.includes(p.id)).length,
  })).filter(d => d.mentions > 0).sort((a, b) => b.mentions - a.mentions).slice(0, 6);

  const completionRate = relevantBookings.length > 0 ? Math.round((completed.length / relevantBookings.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-500 mt-1">Performance insights and metrics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Visits" value={relevantBookings.length} icon={<Calendar className="w-5 h-5" />} color="primary" />
        <StatCard label="Completed" value={completed.length} icon={<TrendingUp className="w-5 h-5" />} color="emerald" trend={{ value: `${completionRate}% rate`, positive: completionRate > 50 }} />
        <StatCard label="Pending" value={pending.length} icon={<Users className="w-5 h-5" />} color="amber" />
        <StatCard label="Cancelled" value={cancelled.length} icon={<BarChart3 className="w-5 h-5" />} color="rose" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Visit Trend (14 Days)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#0ea5e9" strokeWidth={2} name="Total" dot={{ fill: '#0ea5e9', r: 4 }} />
              <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} name="Completed" dot={{ fill: '#10b981', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Visit Type */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Visit Type Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={visitTypeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {visitTypeData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Products */}
        {productData.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Top Products Discussed</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={productData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" width={100} />
                <Tooltip />
                <Bar dataKey="mentions" fill="url(#prodGradient)" radius={[0, 6, 6, 0]} />
                <defs>
                  <linearGradient id="prodGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Specialty (for pharma/hospital) */}
        {specialtyData.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Visits by Specialty</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={specialtyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="visits" radius={[6, 6, 0, 0]}>
                  {specialtyData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
