import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video, MapPin, Phone, MessageSquare, Copy, ExternalLink } from 'lucide-react';
import { Booking } from '@/types';
import { useStore } from '@/store';
import { cn, getStatusColor } from '@/lib/utils';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';

interface BookingCardProps {
  booking: Booking;
  onClick?: () => void;
  showActions?: boolean;
}

const visitTypeIcons: Record<string, React.ReactNode> = {
  'video': <Video className="w-4 h-4" />,
  'in-person': <MapPin className="w-4 h-4" />,
  'voice': <Phone className="w-4 h-4" />,
  'text': <MessageSquare className="w-4 h-4" />,
};

export function BookingCard({ booking, onClick }: BookingCardProps) {
  const { getUserById, getDoctorProfile, getOrganization } = useStore();

  const rep = getUserById(booking.repId);
  const doctor = getUserById(booking.doctorId);
  const doctorProfile = getDoctorProfile(booking.doctorId);
  const org = booking.organizationId ? getOrganization(booking.organizationId) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="bg-white rounded-2xl border border-slate-200/60 p-5 hover:shadow-md transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-slate-900 text-sm">{booking.title}</h3>
        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium border', getStatusColor(booking.status))}>
          {booking.status}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>{booking.date}</span>
          <Clock className="w-3.5 h-3.5 ml-2" />
          <span>{booking.time}</span>
          <span className="text-slate-300">|</span>
          <span>{booking.duration} min</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {visitTypeIcons[booking.visitType]}
          <span className="capitalize">{booking.visitType}</span>
          {org && (
            <>
              <span className="text-slate-300">|</span>
              <span>{org.name}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 pt-3 border-t border-slate-100">
        {doctor && (
          <div className="flex items-center gap-2">
            <Avatar firstName={doctor.firstName} lastName={doctor.lastName} size="sm" />
            <div>
              <p className="text-xs font-medium text-slate-700">{doctor.title} {doctor.firstName} {doctor.lastName}</p>
              {doctorProfile && <p className="text-xs text-slate-400">{doctorProfile.specialty}</p>}
            </div>
          </div>
        )}
        {rep && (
          <div className="flex items-center gap-2 ml-auto">
            <div className="text-right">
              <p className="text-xs font-medium text-slate-700">{rep.firstName} {rep.lastName}</p>
              <p className="text-xs text-slate-400">Rep</p>
            </div>
            <Avatar firstName={rep.firstName} lastName={rep.lastName} size="sm" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
