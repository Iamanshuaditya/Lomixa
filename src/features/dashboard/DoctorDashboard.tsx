import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock, DollarSign, ArrowRight, Video, ClipboardList, FileText, Settings } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BookingCard } from '@/components/shared/BookingCard';
import { useStore } from '@/store';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function DoctorDashboard() {
  const navigate = useNavigate();
  const { currentUser, bookings, invoices } = useStore();
  if (!currentUser) return null;

  const myBookings = bookings.filter(b => b.doctorId === currentUser.id);
  const today = new Date().toISOString().split('T')[0];
  const todayBookings = myBookings.filter(b => b.date === today);
  const pendingApprovals = myBookings.filter(b => b.status === 'pending');
  const completed = myBookings.filter(b => b.status === 'completed');
  const myInvoices = invoices.filter(i => i.doctorId === currentUser.id);
  const totalEarnings = myInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0);

  const upcoming = [...myBookings].filter(b => b.date >= today && b.status !== 'cancelled').sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const nextAppointment = upcoming[0];

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const ds = d.toISOString().split('T')[0];
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), visits: myBookings.filter(b => b.date === ds && b.status === 'completed').length };
  });

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {currentUser.title} {currentUser.firstName}!</h1>
        <p className="text-slate-500 mt-1">{todayBookings.length > 0 ? `You have ${todayBookings.length} visit(s) today` : 'No visits scheduled for today'}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's Visits" value={todayBookings.length} icon={<Calendar className="w-5 h-5" />} color="primary" />
        <StatCard label="Pending Approvals" value={pendingApprovals.length} icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard label="Completed" value={completed.length} icon={<CheckCircle className="w-5 h-5" />} color="emerald" />
        <StatCard label="Total Earnings" value={`$${totalEarnings}`} icon={<DollarSign className="w-5 h-5" />} color="violet" />
      </div>

      {/* Next Appointment */}
      {nextAppointment && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-primary-500 to-cyan-500 rounded-2xl p-6 text-white">
          <p className="text-sm font-medium text-white/70 mb-1">Next Appointment</p>
          <h3 className="text-lg font-bold">{nextAppointment.title}</h3>
          <div className="flex items-center gap-4 mt-2 text-sm text-white/80">
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {nextAppointment.date}</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {nextAppointment.time}</span>
          </div>
          {nextAppointment.visitType === 'video' && (
            <Button className="mt-4 bg-white text-primary-700 hover:bg-white/90" size="sm" onClick={() => navigate('/app/calls')}>
              <Video className="w-4 h-4" /> Join Call
            </Button>
          )}
        </motion.div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: 'My Schedule', icon: <ClipboardList className="w-5 h-5" />, path: '/app/doctor/schedule', color: 'from-primary-500 to-cyan-500' },
            { label: 'My Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings', color: 'from-violet-500 to-purple-500' },
            { label: 'My Invoices', icon: <FileText className="w-5 h-5" />, path: '/app/doctor/invoices', color: 'from-emerald-500 to-teal-500' },
            { label: 'Join Call', icon: <Video className="w-5 h-5" />, path: '/app/calls', color: 'from-blue-500 to-indigo-500' },
            { label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/app/settings', color: 'from-amber-500 to-orange-500' },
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
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Visits This Week</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Line type="monotone" dataKey="visits" stroke="#0ea5e9" strokeWidth={3} dot={{ fill: '#0ea5e9', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Upcoming Appointments</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/bookings')}>View All <ArrowRight className="w-4 h-4" /></Button>
          </div>
          <div className="space-y-3">
            {upcoming.slice(0, 4).map(b => <BookingCard key={b.id} booking={b} />)}
            {upcoming.length === 0 && <p className="text-sm text-slate-400 text-center py-8">No upcoming appointments</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
