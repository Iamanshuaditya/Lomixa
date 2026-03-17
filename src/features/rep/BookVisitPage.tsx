import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Star, MapPin, Calendar, Clock, Video, ArrowRight, ArrowLeft, CheckCircle, Package } from 'lucide-react';
import { useStore } from '@/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/components/ui/Toast';
import { cn, generateId } from '@/lib/utils';
import { VisitType } from '@/types';

type Step = 'doctor' | 'slot' | 'details' | 'confirm';

export function BookVisitPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, users, doctorProfiles, organizations, availabilitySlots, products, addBooking, addMeeting, addNotification } = useStore();

  const [step, setStep] = useState<Step>('doctor');
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [visitType, setVisitType] = useState<VisitType>('video');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [title, setTitle] = useState('');

  if (!currentUser) return null;

  const myProducts = products.filter(p => p.organizationId === currentUser.organizationId && !p.isArchived);
  const specialties = [...new Set(doctorProfiles.map(dp => dp.specialty))];

  const doctors = doctorProfiles.map(dp => ({
    ...dp,
    user: users.find(u => u.id === dp.userId),
    hospital: dp.hospitalId ? organizations.find(o => o.id === dp.hospitalId) : null,
    slots: availabilitySlots.filter(s => s.doctorId === dp.userId && !s.isBooked && !s.isBlocked).length,
  })).filter(d => d.user);

  const filteredDoctors = doctors.filter(d => {
    if (search) {
      const q = search.toLowerCase();
      if (!d.user!.firstName.toLowerCase().includes(q) && !d.user!.lastName.toLowerCase().includes(q) && !d.specialty.toLowerCase().includes(q)) return false;
    }
    if (specialtyFilter && d.specialty !== specialtyFilter) return false;
    return true;
  });

  const selectedDoctor = doctors.find(d => d.userId === selectedDoctorId);
  const doctorSlots = selectedDoctorId
    ? availabilitySlots.filter(s => s.doctorId === selectedDoctorId && !s.isBooked && !s.isBlocked && s.date >= new Date().toISOString().split('T')[0])
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    : [];
  const selectedSlot = doctorSlots.find(s => s.id === selectedSlotId);

  const handleBook = () => {
    if (!selectedDoctor || !selectedSlot) return;

    const booking = addBooking({
      title: title || `Visit with ${selectedDoctor.user!.title} ${selectedDoctor.user!.firstName} ${selectedDoctor.user!.lastName}`,
      repId: currentUser.id,
      doctorId: selectedDoctorId,
      hospitalId: selectedDoctor.hospitalId,
      organizationId: currentUser.organizationId,
      visitType,
      date: selectedSlot.date,
      time: selectedSlot.startTime,
      duration: selectedSlot.duration,
      status: 'pending',
      notes,
      productIds: selectedProducts,
      createdBy: currentUser.id,
    });

    // Create meeting for video visits
    if (visitType === 'video') {
      const meeting = addMeeting({
        title: booking.title,
        bookingId: booking.id,
        hostId: currentUser.id,
        participantIds: [currentUser.id, selectedDoctorId],
        scheduledStart: `${selectedSlot.date}T${selectedSlot.startTime}:00`,
        status: 'scheduled',
        meetingLink: '',
        chatMessages: [],
        notes: [],
      });
    }

    addNotification({
      userId: selectedDoctorId,
      type: 'booking_request',
      title: 'New Booking Request',
      message: `${currentUser.firstName} ${currentUser.lastName} wants to schedule: ${booking.title}`,
      isRead: false,
      createdAt: new Date().toISOString().split('T')[0],
      actionUrl: '/app/bookings',
    });

    toast('success', 'Booking Created!', 'Your visit request has been sent to the doctor');
    navigate('/app/bookings');
  };

  const steps: { key: Step; label: string }[] = [
    { key: 'doctor', label: 'Choose Doctor' },
    { key: 'slot', label: 'Select Slot' },
    { key: 'details', label: 'Visit Details' },
    { key: 'confirm', label: 'Confirm' },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      <h1 className="text-2xl font-bold text-slate-900">Book a Visit</h1>

      {/* Steps */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.key}>
            <div className={cn('flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all', step === s.key ? 'bg-primary-500 text-white' : steps.indexOf(steps.find(st => st.key === step)!) > i ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">{i + 1}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < steps.length - 1 && <ArrowRight className="w-4 h-4 text-slate-300" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Choose Doctor */}
      {step === 'doctor' && (
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto">
            <button onClick={() => setSpecialtyFilter('')} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer', !specialtyFilter ? 'bg-primary-500 text-white' : 'bg-white border border-slate-200 text-slate-600')}>All</button>
            {specialties.map(s => <button key={s} onClick={() => setSpecialtyFilter(s)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer', specialtyFilter === s ? 'bg-primary-500 text-white' : 'bg-white border border-slate-200 text-slate-600')}>{s}</button>)}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map(doc => (
              <motion.div key={doc.userId} whileHover={{ y: -2 }}>
                <Card hover onClick={() => { setSelectedDoctorId(doc.userId); setStep('slot'); }} className={cn(selectedDoctorId === doc.userId && 'ring-2 ring-primary-500')}>
                  <div className="flex items-center gap-3">
                    <Avatar firstName={doc.user!.firstName} lastName={doc.user!.lastName} size="lg" />
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">{doc.user!.title} {doc.user!.firstName} {doc.user!.lastName}</h3>
                      <p className="text-xs text-primary-600">{doc.specialty}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />{doc.rating}
                        <span className="text-emerald-600">{doc.slots} slots</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Select Slot */}
      {step === 'slot' && selectedDoctor && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-primary-50 p-4 rounded-xl border border-primary-100">
            <Avatar firstName={selectedDoctor.user!.firstName} lastName={selectedDoctor.user!.lastName} />
            <div>
              <p className="font-semibold text-slate-900">{selectedDoctor.user!.title} {selectedDoctor.user!.firstName} {selectedDoctor.user!.lastName}</p>
              <p className="text-sm text-primary-600">{selectedDoctor.specialty}</p>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm font-medium text-slate-700 mb-2">Visit Type</p>
            <div className="flex gap-2">
              {(['video', 'in-person', 'voice', 'text'] as VisitType[]).map(vt => (
                <button key={vt} onClick={() => setVisitType(vt)} className={cn('px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all cursor-pointer', visitType === vt ? 'bg-primary-500 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}>{vt}</button>
              ))}
            </div>
          </div>

          {doctorSlots.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {doctorSlots.slice(0, 20).map(slot => (
                <button
                  key={slot.id}
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all cursor-pointer',
                    selectedSlotId === slot.id ? 'bg-primary-50 border-primary-300 ring-2 ring-primary-500' : 'bg-white border-slate-200 hover:border-primary-200'
                  )}
                >
                  <p className="text-xs text-slate-500">{new Date(slot.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{slot.startTime} - {slot.endTime}</p>
                  <p className="text-xs text-slate-400">{slot.duration} min</p>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">No available slots</p>
          )}

          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep('doctor')}><ArrowLeft className="w-4 h-4" /> Back</Button>
            <Button onClick={() => setStep('details')} disabled={!selectedSlotId}>Next <ArrowRight className="w-4 h-4" /></Button>
          </div>
        </div>
      )}

      {/* Step 3: Details */}
      {step === 'details' && (
        <div className="max-w-xl space-y-4">
          <Input label="Visit Title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Product Discussion with Dr. Smith" />
          <Textarea label="Notes / Agenda" value={notes} onChange={e => setNotes(e.target.value)} placeholder="What would you like to discuss?" />

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Attach Products</p>
            <div className="space-y-2">
              {myProducts.map(p => (
                <label key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" checked={selectedProducts.includes(p.id)} onChange={e => setSelectedProducts(e.target.checked ? [...selectedProducts, p.id] : selectedProducts.filter(id => id !== p.id))} className="rounded border-slate-300" />
                  <Package className="w-4 h-4 text-primary-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.category} - {p.form}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep('slot')}><ArrowLeft className="w-4 h-4" /> Back</Button>
            <Button onClick={() => setStep('confirm')}>Review <ArrowRight className="w-4 h-4" /></Button>
          </div>
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 'confirm' && selectedDoctor && selectedSlot && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl space-y-4">
          <Card className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">{title || `Visit with ${selectedDoctor.user!.firstName} ${selectedDoctor.user!.lastName}`}</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400 uppercase">Doctor</p>
                <p className="text-sm text-slate-700 mt-0.5">{selectedDoctor.user!.title} {selectedDoctor.user!.firstName} {selectedDoctor.user!.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase">Specialty</p>
                <p className="text-sm text-slate-700 mt-0.5">{selectedDoctor.specialty}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase">Date & Time</p>
                <p className="text-sm text-slate-700 mt-0.5">{selectedSlot.date} at {selectedSlot.startTime}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase">Visit Type</p>
                <p className="text-sm text-slate-700 mt-0.5 capitalize">{visitType}</p>
              </div>
            </div>

            {notes && (
              <div>
                <p className="text-xs text-slate-400 uppercase">Notes</p>
                <p className="text-sm text-slate-600 mt-0.5">{notes}</p>
              </div>
            )}

            {selectedProducts.length > 0 && (
              <div>
                <p className="text-xs text-slate-400 uppercase">Products</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedProducts.map(pid => {
                    const p = myProducts.find(pr => pr.id === pid);
                    return p && <span key={pid} className="px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 text-xs">{p.name}</span>;
                  })}
                </div>
              </div>
            )}

            {visitType === 'video' && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100">
                <Video className="w-5 h-5 text-blue-600" />
                <p className="text-sm text-blue-700">A meeting link will be generated automatically</p>
              </div>
            )}
          </Card>

          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep('details')}><ArrowLeft className="w-4 h-4" /> Back</Button>
            <Button onClick={handleBook}><CheckCircle className="w-4 h-4" /> Submit Booking</Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
