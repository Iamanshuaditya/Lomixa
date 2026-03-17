import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, Video, MapPin, Phone, MessageSquare, Copy, ExternalLink, CheckCircle, XCircle, RotateCcw, FileText } from 'lucide-react';
import { Booking } from '@/types';
import { useStore } from '@/store';
import { cn, getStatusColor } from '@/lib/utils';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { Textarea } from '../ui/Input';
import { useToast } from '../ui/Toast';

interface Props {
  booking: Booking | null;
  onClose: () => void;
}

export function BookingDetailDrawer({ booking, onClose }: Props) {
  const { getUserById, getDoctorProfile, getOrganization, products, updateBooking, currentUser, meetings, addMeeting } = useStore();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');

  if (!booking) return null;

  const rep = getUserById(booking.repId);
  const doctor = getUserById(booking.doctorId);
  const doctorProfile = getDoctorProfile(booking.doctorId);
  const org = booking.organizationId ? getOrganization(booking.organizationId) : null;
  const bookingProducts = products.filter(p => booking.productIds.includes(p.id));
  const meeting = meetings.find(m => m.bookingId === booking.id);

  const handleConfirm = () => {
    updateBooking(booking.id, { status: 'confirmed' });
    toast('success', 'Booking Confirmed', 'The booking has been confirmed successfully.');
  };

  const handleCancel = () => {
    updateBooking(booking.id, { status: 'cancelled' });
    toast('info', 'Booking Cancelled');
  };

  const handleComplete = () => {
    updateBooking(booking.id, { status: 'completed', consultationNotes: notes || undefined });
    toast('success', 'Booking Completed');
  };

  const handleJoinCall = () => {
    let meetingToJoin = meeting;
    if (!meetingToJoin && booking.visitType === 'video') {
      meetingToJoin = addMeeting({
        title: booking.title,
        bookingId: booking.id,
        hostId: booking.repId,
        participantIds: [booking.repId, booking.doctorId],
        scheduledStart: `${booking.date}T${booking.time}:00`,
        status: 'scheduled',
        meetingLink: '',
        chatMessages: [],
        notes: [],
      });
      updateBooking(booking.id, { meetingId: meetingToJoin.id, meetingLink: meetingToJoin.meetingLink });
    }
    if (meetingToJoin) {
      navigate(`/app/calls/${meetingToJoin.id}`);
    }
  };

  const handleCopyLink = () => {
    const link = meeting?.meetingLink || booking.meetingLink || '';
    if (link) {
      navigator.clipboard.writeText(link);
      toast('success', 'Link Copied');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/30 z-50"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 overflow-y-auto"
      >
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Booking Details</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Title & Status */}
          <div>
            <h3 className="text-xl font-bold text-slate-900">{booking.title}</h3>
            <span className={cn('inline-flex mt-2 px-3 py-1 rounded-full text-xs font-medium border', getStatusColor(booking.status))}>
              {booking.status}
            </span>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-400 uppercase font-medium">Date</p>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Calendar className="w-4 h-4 text-primary-500" />
                {booking.date}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400 uppercase font-medium">Time</p>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Clock className="w-4 h-4 text-primary-500" />
                {booking.time} ({booking.duration} min)
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400 uppercase font-medium">Visit Type</p>
              <p className="text-sm text-slate-700 capitalize">{booking.visitType}</p>
            </div>
            {org && (
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase font-medium">Organization</p>
                <p className="text-sm text-slate-700">{org.name}</p>
              </div>
            )}
          </div>

          {/* Participants */}
          <div className="space-y-3">
            <p className="text-xs text-slate-400 uppercase font-medium">Participants</p>
            {doctor && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <Avatar firstName={doctor.firstName} lastName={doctor.lastName} />
                <div>
                  <p className="text-sm font-medium text-slate-900">{doctor.title} {doctor.firstName} {doctor.lastName}</p>
                  {doctorProfile && <p className="text-xs text-slate-500">{doctorProfile.specialty}</p>}
                </div>
              </div>
            )}
            {rep && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <Avatar firstName={rep.firstName} lastName={rep.lastName} />
                <div>
                  <p className="text-sm font-medium text-slate-900">{rep.firstName} {rep.lastName}</p>
                  <p className="text-xs text-slate-500">Sales Representative</p>
                </div>
              </div>
            )}
          </div>

          {/* Products */}
          {bookingProducts.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400 uppercase font-medium">Products</p>
              {bookingProducts.map(p => (
                <div key={p.id} className="px-3 py-2 rounded-xl bg-gradient-to-r from-primary-50 to-cyan-50 border border-primary-100">
                  <p className="text-sm font-medium text-primary-700">{p.name}</p>
                  <p className="text-xs text-primary-500">{p.category} - {p.form}</p>
                </div>
              ))}
            </div>
          )}

          {/* Notes */}
          {booking.notes && (
            <div className="space-y-1">
              <p className="text-xs text-slate-400 uppercase font-medium">Notes</p>
              <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl">{booking.notes}</p>
            </div>
          )}

          {booking.consultationNotes && (
            <div className="space-y-1">
              <p className="text-xs text-slate-400 uppercase font-medium">Consultation Notes</p>
              <p className="text-sm text-slate-700 bg-emerald-50 p-3 rounded-xl border border-emerald-100">{booking.consultationNotes}</p>
            </div>
          )}

          {booking.followUpActions && booking.followUpActions.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400 uppercase font-medium">Follow-up Actions</p>
              <ul className="space-y-1">
                {booking.followUpActions.map((action, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Add Notes */}
          {booking.status === 'confirmed' && (
            <div className="space-y-2">
              <Textarea
                label="Add Consultation Notes"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Enter consultation notes..."
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
            {booking.status === 'pending' && (currentUser?.role === 'doctor' || currentUser?.role === 'hospital_admin') && (
              <>
                <Button onClick={handleConfirm} size="sm">
                  <CheckCircle className="w-4 h-4" /> Confirm
                </Button>
                <Button variant="danger" onClick={handleCancel} size="sm">
                  <XCircle className="w-4 h-4" /> Decline
                </Button>
              </>
            )}
            {booking.status === 'confirmed' && (
              <>
                {booking.visitType === 'video' && (
                  <Button onClick={handleJoinCall} size="sm">
                    <Video className="w-4 h-4" /> Join Call
                  </Button>
                )}
                <Button variant="secondary" onClick={handleComplete} size="sm">
                  <CheckCircle className="w-4 h-4" /> Mark Complete
                </Button>
                <Button variant="outline" onClick={handleCancel} size="sm">
                  <XCircle className="w-4 h-4" /> Cancel
                </Button>
              </>
            )}
            {booking.visitType === 'video' && (meeting?.meetingLink || booking.meetingLink) && (
              <Button variant="ghost" onClick={handleCopyLink} size="sm">
                <Copy className="w-4 h-4" /> Copy Link
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
