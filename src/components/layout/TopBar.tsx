import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell, ChevronDown, LogOut, Users, RotateCcw, Moon, Sun } from 'lucide-react';
import { useStore } from '@/store';
import { getRoleLabel, getRoleBadgeColor, cn } from '@/lib/utils';
import { Avatar } from '../ui/Avatar';

export function TopBar() {
  const { currentUser, sidebarOpen, setSidebarOpen, notifications, users, switchUser, logout, resetData, theme, setTheme } = useStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const navigate = useNavigate();

  if (!currentUser) return null;

  const unreadNotifs = notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;
  const seedUsers = users.filter(u => u.id.startsWith('user-'));
  const groupedUsers = {
    'Pharma Admins': seedUsers.filter(u => u.role === 'pharma_admin'),
    'Hospital Admins': seedUsers.filter(u => u.role === 'hospital_admin'),
    'Doctors': seedUsers.filter(u => u.role === 'doctor'),
    'Sales Reps': seedUsers.filter(u => u.role === 'sales_rep'),
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-slate-200/60">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button
            onClick={() => navigate('/app/notifications')}
            className="relative p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {unreadNotifs > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
              >
                {unreadNotifs}
              </motion.span>
            )}
          </button>

          {/* Role badge */}
          <span className={cn('hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-semibold', getRoleBadgeColor(currentUser.role))}>
            {getRoleLabel(currentUser.role)}
          </span>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => { setShowUserMenu(!showUserMenu); setShowSwitcher(false); }}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} size="sm" />
              <span className="hidden sm:block text-sm font-medium text-slate-700">
                {currentUser.firstName}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">
                      {currentUser.firstName} {currentUser.lastName}
                    </p>
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                  </div>

                  <div className="p-2">
                    <button
                      onClick={() => { setShowSwitcher(true); setShowUserMenu(false); }}
                      className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      Switch User
                    </button>
                    <button
                      onClick={() => { resetData(); setShowUserMenu(false); }}
                      className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Demo Data
                    </button>
                    <button
                      onClick={() => { logout(); navigate('/login'); setShowUserMenu(false); }}
                      className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* User Switcher Panel */}
            <AnimatePresence>
              {showSwitcher && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 max-h-[70vh] overflow-y-auto"
                >
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Switch User</h3>
                    <button onClick={() => setShowSwitcher(false)} className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer">Close</button>
                  </div>
                  {Object.entries(groupedUsers).map(([group, groupUsers]) => (
                    <div key={group}>
                      <p className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50">{group}</p>
                      {groupUsers.map(user => (
                        <button
                          key={user.id}
                          onClick={() => {
                            switchUser(user.id);
                            setShowSwitcher(false);
                            navigate('/app/dashboard');
                          }}
                          className={cn(
                            'flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-slate-50 transition-colors cursor-pointer',
                            currentUser.id === user.id && 'bg-primary-50'
                          )}
                        >
                          <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
                          <div className="text-left">
                            <p className="font-medium text-slate-900">{user.firstName} {user.lastName}</p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                          </div>
                          {currentUser.id === user.id && (
                            <span className="ml-auto text-xs text-primary-600 font-semibold">Active</span>
                          )}
                        </button>
                      ))}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
