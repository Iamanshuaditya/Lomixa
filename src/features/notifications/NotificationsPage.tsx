import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Calendar, Video, FileText, UserPlus, CheckCircle, XCircle, Check } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';
import { NotificationType } from '@/types';

const notifIcons: Record<NotificationType, React.ReactNode> = {
  booking_request: <Calendar className="w-5 h-5 text-blue-500" />,
  booking_confirmed: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  booking_cancelled: <XCircle className="w-5 h-5 text-red-500" />,
  call_starting: <Video className="w-5 h-5 text-primary-500" />,
  invoice_available: <FileText className="w-5 h-5 text-violet-500" />,
  invitation_sent: <UserPlus className="w-5 h-5 text-amber-500" />,
  invitation_accepted: <UserPlus className="w-5 h-5 text-emerald-500" />,
};

export function NotificationsPage() {
  const { currentUser, getNotificationsForUser, markNotificationRead, markAllNotificationsRead } = useStore();
  if (!currentUser) return null;

  const notifications = getNotificationsForUser(currentUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-slate-500 mt-1">{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        {unread > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
            <Check className="w-4 h-4" /> Mark All Read
          </Button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-2">
          {notifications.map((notif, i) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => markNotificationRead(notif.id)}
              className={cn(
                'flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer',
                notif.isRead
                  ? 'bg-white border-slate-200/60'
                  : 'bg-primary-50/50 border-primary-200/60 shadow-sm'
              )}
            >
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                {notifIcons[notif.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className={cn('text-sm font-semibold', notif.isRead ? 'text-slate-700' : 'text-slate-900')}>
                    {notif.title}
                  </h3>
                  <span className="text-xs text-slate-400 whitespace-nowrap">{notif.createdAt}</span>
                </div>
                <p className="text-sm text-slate-500 mt-0.5">{notif.message}</p>
              </div>
              {!notif.isRead && <div className="w-2.5 h-2.5 rounded-full bg-primary-500 shrink-0 mt-2" />}
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Bell className="w-8 h-8" />}
          title="No notifications"
          description="You're all caught up! Notifications will appear here."
        />
      )}
    </div>
  );
}
