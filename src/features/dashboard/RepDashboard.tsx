import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock, Package, ArrowRight, Video, Search, Settings } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BookingCard } from '@/components/shared/BookingCard';
import { useStore } from '@/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function RepDashboard() {
  const navigate = useNavigate();
  const { currentUser, bookings, products } = useStore();
  if (!currentUser) return null;

  const myBookings = bookings.filter(b => b.repId === currentUser.id);
  const today = new Date().toISOString().split('T')[0];
  const upcoming = myBookings.filter(b => b.date >= today && b.status !== 'cancelled').sort((a, b) => a.date.localeCompare(b.date));
  const completed = myBookings.filter(b => b.status === 'completed');
  const pending = myBookings.filter(b => b.status === 'pending');
  const myProducts = products.filter(p => p.repId === currentUser.id || p.organizationId === currentUser.organizationId);

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const ds = d.toISOString().split('T')[0];
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), visits: myBookings.filter(b => b.date === ds).length };
  });

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {currentUser.firstName}!</h1>
        <p className="text-slate-500 mt-1">{upcoming.length > 0 ? `You have ${upcoming.length} upcoming visit(s)` : 'No upcoming visits'}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Upcoming Visits" value={upcoming.length} icon={<Calendar className="w-5 h-5" />} color="primary" />
        <StatCard label="Completed" value={completed.length} icon={<CheckCircle className="w-5 h-5" />} color="emerald" />
        <StatCard label="Pending Approval" value={pending.length} icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard label="Products" value={myProducts.filter(p => !p.isArchived).length} icon={<Package className="w-5 h-5" />} color="violet" />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: 'Book Visit', icon: <Search className="w-5 h-5" />, path: '/app/rep/book-visit', color: 'from-primary-500 to-cyan-500' },
            { label: 'My Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings', color: 'from-violet-500 to-purple-500' },
            { label: 'Meetings', icon: <Video className="w-5 h-5" />, path: '/app/rep/meetings', color: 'from-blue-500 to-indigo-500' },
            { label: 'Products', icon: <Package className="w-5 h-5" />, path: '/app/rep/products', color: 'from-emerald-500 to-teal-500' },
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
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="visits" fill="url(#repBarGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="repBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Recent Bookings</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/bookings')}>View All <ArrowRight className="w-4 h-4" /></Button>
          </div>
          <div className="space-y-3">
            {upcoming.slice(0, 4).map(b => <BookingCard key={b.id} booking={b} />)}
            {upcoming.length === 0 && <p className="text-sm text-slate-400 text-center py-8">No bookings yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
