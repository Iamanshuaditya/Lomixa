import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Filter, Search, Grid, List } from 'lucide-react';
import { useStore } from '@/store';
import { BookingCard } from '@/components/shared/BookingCard';
import { BookingDetailDrawer } from '@/components/shared/BookingDetailDrawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Booking, BookingStatus } from '@/types';
import { cn } from '@/lib/utils';

const statusTabs: { label: string; value: BookingStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Rescheduled', value: 'rescheduled' },
];

export function BookingsPage() {
  const { currentUser, getBookingsForUser } = useStore();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const allBookings = useMemo(() => {
    if (!currentUser) return [];
    return getBookingsForUser(currentUser.id, currentUser.role);
  }, [currentUser, getBookingsForUser]);

  const filteredBookings = useMemo(() => {
    let result = allBookings;
    if (statusFilter !== 'all') result = result.filter(b => b.status === statusFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(b => b.title.toLowerCase().includes(q) || b.notes?.toLowerCase().includes(q));
    }
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [allBookings, statusFilter, searchQuery]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allBookings.length };
    allBookings.forEach(b => { counts[b.status] = (counts[b.status] || 0) + 1; });
    return counts;
  }, [allBookings]);

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
          <p className="text-slate-500 mt-1">{allBookings.length} total bookings</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search bookings..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {statusTabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer',
              statusFilter === tab.value
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            )}
          >
            {tab.label} {statusCounts[tab.value] ? `(${statusCounts[tab.value]})` : '(0)'}
          </button>
        ))}
      </div>

      {/* Bookings Grid */}
      {filteredBookings.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBookings.map((booking, i) => (
            <motion.div key={booking.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <BookingCard booking={booking} onClick={() => setSelectedBooking(booking)} />
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Calendar className="w-8 h-8" />}
          title="No bookings found"
          description={searchQuery ? 'Try adjusting your search or filters' : 'No bookings match the current filter'}
        />
      )}

      {/* Drawer */}
      {selectedBooking && (
        <BookingDetailDrawer booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
      )}
    </div>
  );
}
