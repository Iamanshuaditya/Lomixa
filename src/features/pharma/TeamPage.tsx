import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Search, Mail, Phone, MapPin, Package, Edit, ToggleLeft, ToggleRight } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { Badge } from '@/components/ui/Badge';
import { generateId } from '@/lib/utils';

export function TeamPage() {
  const { currentUser, users, repProfiles, products, registerUser, addRepProfile } = useStore();
  const { toast } = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', title: '', region: '' });

  if (!currentUser) return null;

  const orgReps = repProfiles.filter(r => r.organizationId === currentUser.organizationId);
  const repUsers = orgReps.map(r => ({ ...r, user: users.find(u => u.id === r.userId) })).filter(r => r.user);

  const filtered = repUsers.filter(r => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return r.user!.firstName.toLowerCase().includes(q) || r.user!.lastName.toLowerCase().includes(q) || r.user!.email.toLowerCase().includes(q);
  });

  const handleAddRep = () => {
    const userId = `user-${generateId()}`;
    registerUser({
      id: userId, email: form.email, password: 'demo123', role: 'sales_rep',
      firstName: form.firstName, lastName: form.lastName, phone: form.phone,
      title: form.title, organizationId: currentUser.organizationId, createdAt: new Date().toISOString().split('T')[0],
    });
    addRepProfile({
      userId, organizationId: currentUser.organizationId || '', jobTitle: form.title,
      assignedRegion: form.region, cities: [], productIds: [], isActive: true,
    });
    toast('success', 'Rep Added', `${form.firstName} ${form.lastName} has been added to the team`);
    setShowAddModal(false);
    setForm({ firstName: '', lastName: '', email: '', phone: '', title: '', region: '' });
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Management</h1>
          <p className="text-slate-500 mt-1">{orgReps.length} sales representative{orgReps.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}><Plus className="w-4 h-4" /> Add Rep</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search team members..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
      </div>

      {filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((rep, i) => {
            const repProducts = products.filter(p => rep.productIds.includes(p.id));
            return (
              <motion.div key={rep.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card hover>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar firstName={rep.user!.firstName} lastName={rep.user!.lastName} size="lg" />
                      <div>
                        <h3 className="font-semibold text-slate-900">{rep.user!.firstName} {rep.user!.lastName}</h3>
                        <p className="text-xs text-slate-500">{rep.jobTitle}</p>
                      </div>
                    </div>
                    <Badge variant={rep.isActive ? 'success' : 'default'}>{rep.isActive ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" /> {rep.user!.email}</div>
                    <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" /> {rep.user!.phone}</div>
                    {rep.assignedRegion && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {rep.assignedRegion}</div>}
                  </div>
                  {repProducts.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-400 mb-1.5">Products</p>
                      <div className="flex flex-wrap gap-1">
                        {repProducts.map(p => (
                          <span key={p.id} className="px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 text-xs">{p.name}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={<Users className="w-8 h-8" />} title="No team members" description="Add sales representatives to your team" action={{ label: 'Add Rep', onClick: () => setShowAddModal(true) }} />
      )}

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Team Member" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Last Name" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <Input label="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <Input label="Job Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <Input label="Assigned Region" value={form.region} onChange={e => setForm({ ...form, region: e.target.value })} />
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAddRep}>Add to Team</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
