import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Building2, Bell, Palette, Lock, LogOut } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/components/ui/Toast';
import { cn, getRoleLabel } from '@/lib/utils';

export function SettingsPage() {
  const { currentUser, getOrganization, logout } = useStore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');

  if (!currentUser) return null;
  const org = currentUser.organizationId ? getOrganization(currentUser.organizationId) : null;

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    ...(org ? [{ id: 'organization', label: 'Organization', icon: <Building2 className="w-4 h-4" /> }] : []),
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Lock className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-56 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer',
                activeTab === tab.id ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'
              )}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
          <button
            onClick={() => { logout(); window.location.href = '/login'; }}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all cursor-pointer mt-4"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-6">
              <div className="flex items-center gap-4">
                <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} size="xl" />
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{currentUser.title} {currentUser.firstName} {currentUser.lastName}</h2>
                  <p className="text-sm text-slate-500">{getRoleLabel(currentUser.role)}</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="First Name" defaultValue={currentUser.firstName} />
                <Input label="Last Name" defaultValue={currentUser.lastName} />
                <Input label="Email" type="email" defaultValue={currentUser.email} />
                <Input label="Phone" type="tel" defaultValue={currentUser.phone} />
              </div>
              <Button onClick={() => toast('success', 'Profile Updated')}>Save Changes</Button>
            </motion.div>
          )}

          {activeTab === 'organization' && org && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-6">
              <h2 className="text-lg font-semibold text-slate-900">{org.name}</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Organization Name" defaultValue={org.name} />
                <Input label="Email" defaultValue={org.email} />
                <Input label="Phone" defaultValue={org.phone} />
                <Input label="Country" defaultValue={org.country} />
                <Input label="City" defaultValue={org.city} />
                <Input label="Address" defaultValue={org.address} />
              </div>
              <Button onClick={() => toast('success', 'Organization Updated')}>Save Changes</Button>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Notification Preferences</h2>
              {['New Bookings', 'Booking Confirmations', 'Booking Cancellations', 'Call Reminders', 'Invoice Updates', 'Team Updates'].map(pref => (
                <label key={pref} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0 cursor-pointer">
                  <span className="text-sm text-slate-700">{pref}</span>
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-primary-500 cursor-pointer" />
                </label>
              ))}
              <Button onClick={() => toast('success', 'Preferences Saved')}>Save Preferences</Button>
            </motion.div>
          )}

          {activeTab === 'appearance' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Appearance</h2>
              <p className="text-sm text-slate-500">Choose your preferred theme</p>
              <div className="grid grid-cols-2 gap-4">
                <button className="p-4 rounded-xl border-2 border-primary-500 bg-white text-center cursor-pointer">
                  <div className="w-full h-20 rounded-lg bg-slate-50 mb-2 border border-slate-200" />
                  <p className="text-sm font-medium text-slate-700">Light</p>
                </button>
                <button className="p-4 rounded-xl border-2 border-slate-200 bg-white text-center cursor-pointer hover:border-primary-300 transition-colors">
                  <div className="w-full h-20 rounded-lg bg-slate-800 mb-2" />
                  <p className="text-sm font-medium text-slate-700">Dark (Coming soon)</p>
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-6">
              <h2 className="text-lg font-semibold text-slate-900">Security</h2>
              <div className="space-y-4">
                <Input label="Current Password" type="password" />
                <Input label="New Password" type="password" />
                <Input label="Confirm New Password" type="password" />
              </div>
              <Button onClick={() => toast('success', 'Password Updated', 'Your password has been changed successfully')}>Update Password</Button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
