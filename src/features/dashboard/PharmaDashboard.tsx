import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Stethoscope, Calendar, Clock, CheckCircle, CreditCard, TrendingUp, ArrowRight, Video, BarChart3, ShoppingBag } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BookingCard } from '@/components/shared/BookingCard';
import { useStore } from '@/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export function PharmaDashboard() {
  const navigate = useNavigate();
  const { currentUser, bookings, users, doctorProfiles, repProfiles, bundlePurchases } = useStore();
  if (!currentUser) return null;

  const orgBookings = bookings.filter(b => b.organizationId === currentUser.organizationId);
  const orgReps = repProfiles.filter(r => r.organizationId === currentUser.organizationId);
  const today = new Date().toISOString().split('T')[0];
  const todayBookings = orgBookings.filter(b => b.date === today);
  const pendingBookings = orgBookings.filter(b => b.status === 'pending');
  const completedThisWeek = orgBookings.filter(b => b.status === 'completed');
  const bundle = bundlePurchases.find(bp => bp.organizationId === currentUser.organizationId);
  const uniqueDoctors = new Set(orgBookings.map(b => b.doctorId));

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const ds = d.toISOString().split('T')[0];
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), bookings: orgBookings.filter(b => b.date === ds).length };
  });

  const recentBookings = [...orgBookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  const quickActions = [
    { label: 'Manage Team', icon: <Users className="w-5 h-5" />, path: '/app/pharma/team', color: 'from-violet-500 to-purple-500' },
    { label: 'Manage Doctors', icon: <Stethoscope className="w-5 h-5" />, path: '/app/pharma/doctors', color: 'from-blue-500 to-indigo-500' },
    { label: 'All Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings', color: 'from-emerald-500 to-teal-500' },
    { label: 'Buy Bundle', icon: <ShoppingBag className="w-5 h-5" />, path: '/app/pharma/bundles', color: 'from-amber-500 to-orange-500' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/app/analytics', color: 'from-primary-500 to-cyan-500' },
    { label: 'Start Call', icon: <Video className="w-5 h-5" />, path: '/app/calls', color: 'from-rose-500 to-pink-500' },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {currentUser.firstName}!</h1>
        <p className="text-slate-500 mt-1">Here's your organization overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Reps" value={orgReps.length} icon={<Users className="w-5 h-5" />} color="violet" trend={{ value: '+2 this month', positive: true }} />
        <StatCard label="Linked Doctors" value={uniqueDoctors.size} icon={<Stethoscope className="w-5 h-5" />} color="blue" trend={{ value: '+3 this month', positive: true }} />
        <StatCard label="Visits Today" value={todayBookings.length} icon={<Calendar className="w-5 h-5" />} color="emerald" />
        <StatCard label="Credits Left" value={bundle ? bundle.creditsTotal - bundle.creditsUsed : 0} icon={<CreditCard className="w-5 h-5" />} color="amber" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map(action => (
            <motion.button
              key={action.label}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(action.path)}
              className="p-4 bg-white rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-all text-center cursor-pointer"
            >
              <div className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-white mb-2`}>
                {action.icon}
              </div>
              <p className="text-xs font-medium text-slate-700">{action.label}</p>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Booking Trend (7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="bookings" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Recent Bookings</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/bookings')}>
              View All <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-3">
            {recentBookings.map(booking => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
            {recentBookings.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8">No recent bookings</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
