import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus, Clock, ChevronLeft, ChevronRight, Trash2, Video, MapPin, Phone, MessageSquare } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { VisitType } from '@/types';

const hours = Array.from({ length: 20 }, (_, i) => {
  const h = Math.floor(i / 2) + 8;
  const m = i % 2 === 0 ? '00' : '30';
  return `${h.toString().padStart(2, '0')}:${m}`;
});

const durations = [
  { value: '5', label: '5 min' }, { value: '10', label: '10 min' }, { value: '15', label: '15 min' },
  { value: '30', label: '30 min' }, { value: '45', label: '45 min' }, { value: '60', label: '60 min' },
];

const visitTypeOptions = [
  { value: 'in-person', label: 'In-person' },
  { value: 'video', label: 'Video' },
  { value: 'voice', label: 'Voice' },
  { value: 'text', label: 'Text' },
];

export function SchedulePage() {
  const { currentUser, availabilitySlots, addAvailabilitySlot, removeAvailabilitySlot } = useStore();
  const { toast } = useToast();
  const [currentWeek, setCurrentWeek] = useState(0);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [slotForm, setSlotForm] = useState({ date: '', startTime: '09:00', endTime: '09:30', duration: '30', visitTypes: ['video', 'in-person'] as VisitType[] });

  if (!currentUser) return null;

  const mySlots = availabilitySlots.filter(s => s.doctorId === currentUser.id);

  const weekDays = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() + currentWeek * 7 - start.getDay() + 1);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [currentWeek]);

  const handleAddSlot = () => {
    addAvailabilitySlot({
      doctorId: currentUser.id,
      date: slotForm.date,
      startTime: slotForm.startTime,
      endTime: slotForm.endTime,
      duration: parseInt(slotForm.duration),
      visitTypes: slotForm.visitTypes,
      isRecurring: false,
      isBlocked: false,
      isBooked: false,
    });
    toast('success', 'Slot Added');
    setShowAddSlot(false);
  };

  const visitTypeIcons: Record<string, React.ReactNode> = {
    'video': <Video className="w-3 h-3" />,
    'in-person': <MapPin className="w-3 h-3" />,
    'voice': <Phone className="w-3 h-3" />,
    'text': <MessageSquare className="w-3 h-3" />,
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Schedule</h1>
          <p className="text-slate-500 mt-1">Manage your availability</p>
        </div>
        <Button onClick={() => setShowAddSlot(true)}><Plus className="w-4 h-4" /> Add Slot</Button>
      </div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/60 p-4">
        <button onClick={() => setCurrentWeek(w => w - 1)} className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer">
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h3 className="font-semibold text-slate-900">
          {weekDays[0].toLocaleDateString('en', { month: 'short', day: 'numeric' })} - {weekDays[6].toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
        </h3>
        <button onClick={() => setCurrentWeek(w => w + 1)} className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer">
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-3">
        {weekDays.map((day, di) => {
          const dateStr = day.toISOString().split('T')[0];
          const daySlots = mySlots.filter(s => s.date === dateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isToday = dateStr === new Date().toISOString().split('T')[0];
          const isWeekend = day.getDay() === 0 || day.getDay() === 6;

          return (
            <motion.div
              key={di}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: di * 0.03 }}
              className={cn(
                'bg-white rounded-2xl border p-3 min-h-[200px]',
                isToday ? 'border-primary-300 bg-primary-50/30' : 'border-slate-200/60',
                isWeekend && 'bg-slate-50/50'
              )}
            >
              <div className="text-center mb-3">
                <p className="text-xs text-slate-400 uppercase">{day.toLocaleDateString('en', { weekday: 'short' })}</p>
                <p className={cn('text-lg font-bold', isToday ? 'text-primary-600' : 'text-slate-700')}>{day.getDate()}</p>
              </div>

              <div className="space-y-1.5">
                {daySlots.map(slot => (
                  <div
                    key={slot.id}
                    className={cn(
                      'group px-2 py-1.5 rounded-lg text-xs relative',
                      slot.isBooked ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                      slot.isBlocked ? 'bg-slate-200 text-slate-500' :
                      'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    )}
                  >
                    <p className="font-medium">{slot.startTime} - {slot.endTime}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {slot.visitTypes.slice(0, 2).map(vt => (
                        <span key={vt} className="opacity-60">{visitTypeIcons[vt]}</span>
                      ))}
                    </div>
                    {!slot.isBooked && (
                      <button
                        onClick={() => { removeAvailabilitySlot(slot.id); toast('info', 'Slot Removed'); }}
                        className="absolute -top-1 -right-1 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
                {daySlots.length === 0 && !isWeekend && (
                  <p className="text-xs text-slate-300 text-center py-4">No slots</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add Slot Modal */}
      <Modal isOpen={showAddSlot} onClose={() => setShowAddSlot(false)} title="Add Availability Slot" size="sm">
        <div className="space-y-4">
          <Input label="Date" type="date" value={slotForm.date} onChange={e => setSlotForm({ ...slotForm, date: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Start Time" value={slotForm.startTime} onChange={e => setSlotForm({ ...slotForm, startTime: e.target.value })} options={hours.map(h => ({ value: h, label: h }))} />
            <Select label="End Time" value={slotForm.endTime} onChange={e => setSlotForm({ ...slotForm, endTime: e.target.value })} options={hours.map(h => ({ value: h, label: h }))} />
          </div>
          <Select label="Duration" value={slotForm.duration} onChange={e => setSlotForm({ ...slotForm, duration: e.target.value })} options={durations} />
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Visit Types</p>
            <div className="flex flex-wrap gap-2">
              {visitTypeOptions.map(vt => (
                <button
                  key={vt.value}
                  type="button"
                  onClick={() => {
                    const types = slotForm.visitTypes.includes(vt.value as VisitType)
                      ? slotForm.visitTypes.filter(t => t !== vt.value)
                      : [...slotForm.visitTypes, vt.value as VisitType];
                    setSlotForm({ ...slotForm, visitTypes: types });
                  }}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium border transition-all cursor-pointer',
                    slotForm.visitTypes.includes(vt.value as VisitType) ? 'bg-primary-50 border-primary-300 text-primary-700' : 'bg-white border-slate-200 text-slate-600'
                  )}
                >
                  {vt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowAddSlot(false)}>Cancel</Button>
            <Button onClick={handleAddSlot}>Add Slot</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
