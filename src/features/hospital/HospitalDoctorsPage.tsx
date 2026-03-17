import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Stethoscope, Plus, Search, Star, Calendar, UserPlus, Mail } from 'lucide-react';
import { useStore } from '@/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';

const specialties = ['Cardiology', 'Neurology', 'Oncology', 'Dermatology', 'Endocrinology', 'Pulmonology'];

export function HospitalDoctorsPage() {
  const { currentUser, users, doctorProfiles, availabilitySlots, addNotification } = useStore();
  const { toast } = useToast();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteDept, setInviteDept] = useState('');
  const [search, setSearch] = useState('');

  if (!currentUser) return null;

  const hospitalDoctors = doctorProfiles.filter(dp => dp.hospitalId === currentUser.organizationId).map(dp => ({
    ...dp,
    user: users.find(u => u.id === dp.userId),
    slots: availabilitySlots.filter(s => s.doctorId === dp.userId && !s.isBooked && !s.isBlocked).length,
  })).filter(d => d.user);

  const filtered = hospitalDoctors.filter(d => {
    if (!search) return true;
    const q = search.toLowerCase();
    return d.user!.firstName.toLowerCase().includes(q) || d.user!.lastName.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q);
  });

  const handleInvite = () => {
    addNotification({
      userId: currentUser.id,
      type: 'invitation_sent',
      title: 'Invitation Sent',
      message: `Invitation sent to ${inviteEmail} for ${inviteDept || 'General'} department`,
      isRead: false,
      createdAt: new Date().toISOString().split('T')[0],
    });
    toast('success', 'Invitation Sent', `An invitation has been sent to ${inviteEmail}`);
    setShowInvite(false);
    setInviteEmail('');
    setInviteDept('');
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctor Management</h1>
          <p className="text-slate-500 mt-1">{hospitalDoctors.length} doctors at your hospital</p>
        </div>
        <Button onClick={() => setShowInvite(true)}><UserPlus className="w-4 h-4" /> Invite Doctor</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
      </div>

      {filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc, i) => (
            <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card hover>
                <div className="flex items-center gap-4 mb-4">
                  <Avatar firstName={doc.user!.firstName} lastName={doc.user!.lastName} size="lg" />
                  <div>
                    <h3 className="font-semibold text-slate-900">{doc.user!.title} {doc.user!.firstName} {doc.user!.lastName}</h3>
                    <p className="text-sm text-primary-600">{doc.specialty}</p>
                    {doc.department && <p className="text-xs text-slate-400">{doc.department}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-2 rounded-xl bg-slate-50">
                    <p className="text-lg font-bold text-slate-900">{doc.rating}</p>
                    <p className="text-xs text-slate-500 flex items-center justify-center gap-1"><Star className="w-3 h-3 text-amber-500" /> Rating</p>
                  </div>
                  <div className="text-center p-2 rounded-xl bg-slate-50">
                    <p className="text-lg font-bold text-slate-900">{doc.totalConsultations}</p>
                    <p className="text-xs text-slate-500">Visits</p>
                  </div>
                  <div className="text-center p-2 rounded-xl bg-slate-50">
                    <p className="text-lg font-bold text-emerald-600">{doc.slots}</p>
                    <p className="text-xs text-slate-500">Slots</p>
                  </div>
                </div>
                {doc.tags && doc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {doc.tags.map(tag => <span key={tag} className="px-2 py-0.5 rounded-full bg-primary-50 text-primary-600 text-xs">{tag}</span>)}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Stethoscope className="w-8 h-8" />} title="No doctors found" description="Invite doctors to join your hospital" action={{ label: 'Invite Doctor', onClick: () => setShowInvite(true) }} />
      )}

      <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Invite Doctor" size="sm">
        <div className="space-y-4">
          <Input label="Doctor Email" type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="doctor@example.com" icon={<Mail className="w-4 h-4" />} />
          <Select label="Department / Specialty" value={inviteDept} onChange={e => setInviteDept(e.target.value)} options={specialties.map(s => ({ value: s, label: s }))} />
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowInvite(false)}>Cancel</Button>
            <Button onClick={handleInvite}>Send Invitation</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
