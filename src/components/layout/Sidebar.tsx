import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Calendar, Video, BarChart3, Settings, Bell,
  Users, Building2, Package, CreditCard, Stethoscope, ClipboardList,
  FileText, Search, ShoppingBag, Menu, X, Activity
} from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

const roleNavItems: Record<string, { label: string; icon: React.ReactNode; path: string }[]> = {
  pharma_admin: [
    { label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/app/dashboard' },
    { label: 'Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings' },
    { label: 'Team', icon: <Users className="w-5 h-5" />, path: '/app/pharma/team' },
    { label: 'Doctors', icon: <Stethoscope className="w-5 h-5" />, path: '/app/pharma/doctors' },
    { label: 'Bundles', icon: <ShoppingBag className="w-5 h-5" />, path: '/app/pharma/bundles' },
    { label: 'Calls', icon: <Video className="w-5 h-5" />, path: '/app/calls' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/app/analytics' },
    { label: 'Notifications', icon: <Bell className="w-5 h-5" />, path: '/app/notifications' },
    { label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/app/settings' },
  ],
  hospital_admin: [
    { label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/app/dashboard' },
    { label: 'Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings' },
    { label: 'Doctors', icon: <Stethoscope className="w-5 h-5" />, path: '/app/hospital/doctors' },
    { label: 'Payments', icon: <CreditCard className="w-5 h-5" />, path: '/app/hospital/payments' },
    { label: 'Calls', icon: <Video className="w-5 h-5" />, path: '/app/calls' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/app/analytics' },
    { label: 'Notifications', icon: <Bell className="w-5 h-5" />, path: '/app/notifications' },
    { label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/app/settings' },
  ],
  doctor: [
    { label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/app/dashboard' },
    { label: 'My Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings' },
    { label: 'Schedule', icon: <ClipboardList className="w-5 h-5" />, path: '/app/doctor/schedule' },
    { label: 'Invoices', icon: <FileText className="w-5 h-5" />, path: '/app/doctor/invoices' },
    { label: 'Calls', icon: <Video className="w-5 h-5" />, path: '/app/calls' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/app/analytics' },
    { label: 'Notifications', icon: <Bell className="w-5 h-5" />, path: '/app/notifications' },
    { label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/app/settings' },
  ],
  sales_rep: [
    { label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/app/dashboard' },
    { label: 'Book Visit', icon: <Search className="w-5 h-5" />, path: '/app/rep/book-visit' },
    { label: 'My Bookings', icon: <Calendar className="w-5 h-5" />, path: '/app/bookings' },
    { label: 'Products', icon: <Package className="w-5 h-5" />, path: '/app/rep/products' },
    { label: 'Meetings', icon: <Video className="w-5 h-5" />, path: '/app/rep/meetings' },
    { label: 'Calls', icon: <Video className="w-5 h-5" />, path: '/app/calls' },
    { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/app/analytics' },
    { label: 'Notifications', icon: <Bell className="w-5 h-5" />, path: '/app/notifications' },
    { label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/app/settings' },
  ],
};

export function Sidebar() {
  const { currentUser, sidebarOpen, setSidebarOpen, notifications } = useStore();
  const location = useLocation();

  if (!currentUser) return null;

  const navItems = roleNavItems[currentUser.role] || [];
  const unreadCount = notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-[260px] bg-white border-r border-slate-200/60 flex flex-col',
          'lg:translate-x-0 transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-cyan-600 bg-clip-text text-transparent">
            LOMIXA
          </span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-primary-50 to-cyan-50 text-primary-700 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-semibold">
              {currentUser.firstName.charAt(0)}{currentUser.lastName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {currentUser.firstName} {currentUser.lastName}
              </p>
              <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
