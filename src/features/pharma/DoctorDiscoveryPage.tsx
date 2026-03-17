import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Star, MapPin, Calendar, Stethoscope, Heart, X, Clock } from 'lucide-react';
import { useStore } from '@/store';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function DoctorDiscoveryPage() {
  const { users, doctorProfiles, organizations, availabilitySlots } = useStore();
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const doctors = doctorProfiles.map(dp => ({
    ...dp,
    user: users.find(u => u.id === dp.userId),
    hospital: dp.hospitalId ? organizations.find(o => o.id === dp.hospitalId) : null,
    availableSlots: availabilitySlots.filter(s => s.doctorId === dp.userId && !s.isBooked && !s.isBlocked).length,
  })).filter(d => d.user);

  const specialties = [...new Set(doctorProfiles.map(dp => dp.specialty))];

  const filtered = doctors.filter(d => {
    if (search) {
      const q = search.toLowerCase();
      if (!d.user!.firstName.toLowerCase().includes(q) && !d.user!.lastName.toLowerCase().includes(q) && !d.specialty.toLowerCase().includes(q)) return false;
    }
    if (specialtyFilter && d.specialty !== specialtyFilter) return false;
    return true;
  });

  const selected = selectedDoctor ? doctors.find(d => d.userId === selectedDoctor) : null;

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Doctor Discovery</h1>
        <p className="text-slate-500 mt-1">Browse and connect with doctors</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors by name or specialty..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <button onClick={() => setSpecialtyFilter('')} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer', !specialtyFilter ? 'bg-primary-500 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}>All</button>
          {specialties.map(s => (
            <button key={s} onClick={() => setSpecialtyFilter(s)} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer', specialtyFilter === s ? 'bg-primary-500 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}>{s}</button>
          ))}
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 grid md:grid-cols-2 gap-4">
          {filtered.map((doc, i) => (
            <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card hover onClick={() => setSelectedDoctor(doc.userId)} className={cn(selectedDoctor === doc.userId && 'ring-2 ring-primary-500')}>
                <div className="flex items-start gap-4">
                  <Avatar firstName={doc.user!.firstName} lastName={doc.user!.lastName} size="lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900">{doc.user!.title} {doc.user!.firstName} {doc.user!.lastName}</h3>
                        <p className="text-sm text-primary-600">{doc.specialty}</p>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); const n = new Set(favorites); favorites.has(doc.userId) ? n.delete(doc.userId) : n.add(doc.userId); setFavorites(n); }} className="cursor-pointer">
                        <Heart className={cn('w-5 h-5', favorites.has(doc.userId) ? 'fill-red-500 text-red-500' : 'text-slate-300')} />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {doc.rating}</span>
                      <span>{doc.yearsOfExperience} yrs exp</span>
                      <span>{doc.totalConsultations} visits</span>
                    </div>
                    {doc.hospital && <p className="text-xs text-slate-400 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> {doc.hospital.name}</p>}
                    <div className="flex items-center gap-1 mt-2">
                      <Clock className="w-3 h-3 text-emerald-500" />
                      <span className="text-xs text-emerald-600 font-medium">{doc.availableSlots} slots available</span>
                    </div>
                  </div>
                </div>
                {doc.tags && doc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-slate-100">
                    {doc.tags.map(tag => <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">{tag}</span>)}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Doctor Detail Drawer */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 380 }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden shrink-0"
            >
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900">Doctor Profile</h3>
                  <button onClick={() => setSelectedDoctor(null)} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
                </div>
                <div className="text-center">
                  <Avatar firstName={selected.user!.firstName} lastName={selected.user!.lastName} size="xl" className="mx-auto" />
                  <h2 className="text-lg font-bold text-slate-900 mt-3">{selected.user!.title} {selected.user!.firstName} {selected.user!.lastName}</h2>
                  <p className="text-primary-600">{selected.specialty}</p>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-medium text-slate-700">{selected.rating} Rating</span>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <p className="text-xs text-slate-400 uppercase mb-1">Experience</p>
                  <p className="text-sm text-slate-700">{selected.yearsOfExperience} years</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase mb-1">Total Consultations</p>
                  <p className="text-sm text-slate-700">{selected.totalConsultations}</p>
                </div>
                {selected.hospital && (
                  <div>
                    <p className="text-xs text-slate-400 uppercase mb-1">Hospital</p>
                    <p className="text-sm text-slate-700">{selected.hospital.name}</p>
                  </div>
                )}
                {selected.bio && (
                  <div>
                    <p className="text-xs text-slate-400 uppercase mb-1">Bio</p>
                    <p className="text-sm text-slate-600">{selected.bio}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-slate-400 uppercase mb-1">Available Slots</p>
                  <p className="text-sm text-emerald-600 font-medium">{selected.availableSlots} slots</p>
                </div>
                <Button className="w-full">Request Visit</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
