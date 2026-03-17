import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Calendar, CheckCircle, DollarSign, Clock, ArrowRight, Video, BarChart3, CreditCard, Stethoscope, UserPlus } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BookingCard } from '@/components/shared/BookingCard';
import { useStore } from '@/store';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export function HospitalDashboard() {
  const navigate = useNavigate();
  const { currentUser, bookings, doctorProfiles, invoices } = useStore();
  if (!currentUser) return null;

  const hospitalBookings = bookings.filter(b => b.hospitalId === currentUser.organizationId);
  const hospitalDoctors = doctorProfiles.filter(d => d.hospitalId === currentUser.organizationId);
  const today = new Date().toISOString().split('T')[0];
  const pendingBookings = hospitalBookings.filter(b => b.status === 'pending');
  const completedBookings = hospitalBookings.filter(b => b.status === 'completed');
  const hospitalInvoices = invoices.filter(i => i.hospitalId === currentUser.organizationId);
  const totalRevenue = hospitalInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0);

  const statusData = [
    { name: 'Pending', value: hospitalBookings.filter(b => b.status === 'pending').length, color: '#f59e0b' },
    { name: 'Confirmed', value: hospitalBookings.filter(b => b.status === 'confirmed').length, color: '#3b82f6' },
    { name: 'Completed', value: hospitalBookings.filter(b => b.status === 'completed').length, color: '#10b981' },
    { name: 'Cancelled', value: hospitalBookings.filter(b => b.status === 'cancelled').length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const upcoming = [...hospitalBookings].filter(b => b.date >= today && (b.status === 'confirmed' || b.status === 'pending')).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {currentUser.firstName}!</h1>
        <p className="text-slate-500 mt-1">Hospital management overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Doctors" value={hospitalDoctors.length} icon={<Stethoscope className="w-5 h-5" />} color="blue" />
        <StatCard label="Pending Visits" value={pendingBookings.length} icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard label="Completed" value={completedBookings.length} icon={<CheckCircle className="w-5 h-5" />} color="emerald" />
        <StatCard label="Revenue" value={`$${totalRevenue}`} icon={<DollarSign className="w-5 h-5" />} color="violet" trend={{ value: '+12%', positive: true }} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Manage Doctors', icon: <Stethoscope className="w-5 h-5" />, path: '/app/hospital/doctors', color: 'from-blue-500 to-indigo-500' },
            { label: 'Invite Doctor', icon: <UserPlus className="w-5 h-5" />, path: '/app/hospital/doctors', color: 'from-emerald-500 to-teal-500' },
            { label: 'All Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings', color: 'from-violet-500 to-purple-500' },
            { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/app/analytics', color: 'from-primary-500 to-cyan-500' },
            { label: 'Payments', icon: <CreditCard className="w-5 h-5" />, path: '/app/hospital/payments', color: 'from-amber-500 to-orange-500' },
            { label: 'Start Call', icon: <Video className="w-5 h-5" />, path: '/app/calls', color: 'from-rose-500 to-pink-500' },
          ].map(action => (
            <motion.button key={action.label} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} onClick={() => navigate(action.path)} className="p-4 bg-white rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-all text-center cursor-pointer">
              <div className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-white mb-2`}>{action.icon}</div>
              <p className="text-xs font-medium text-slate-700">{action.label}</p>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Visit Status Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Upcoming Visits</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/bookings')}>View All <ArrowRight className="w-4 h-4" /></Button>
          </div>
          <div className="space-y-3">
            {upcoming.map(b => <BookingCard key={b.id} booking={b} />)}
            {upcoming.length === 0 && <p className="text-sm text-slate-400 text-center py-8">No upcoming visits</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
