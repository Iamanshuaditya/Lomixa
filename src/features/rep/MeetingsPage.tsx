import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Video, Calendar, Clock, Copy, Plus, Users } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';

export function RepMeetingsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, meetings, addMeeting, getUserById, meetingAnalytics } = useStore();
  if (!currentUser) return null;

  const myMeetings = meetings.filter(m => m.participantIds.includes(currentUser.id));
  const upcoming = myMeetings.filter(m => m.status === 'scheduled');
  const past = myMeetings.filter(m => m.status === 'completed');

  const handleTestCall = () => {
    const m = addMeeting({
      title: 'Quick Test Meeting',
      hostId: currentUser.id,
      participantIds: [currentUser.id],
      scheduledStart: new Date().toISOString(),
      status: 'scheduled',
      meetingLink: '',
      chatMessages: [],
      notes: [],
    });
    navigate(`/app/calls/${m.id}`);
  };

  const handleCopy = (link: string) => {
    navigator.clipboard.writeText(link || window.location.origin);
    toast('success', 'Link copied!');
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Video Meetings</h1>
          <p className="text-slate-500 mt-1">Manage your virtual meetings</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleTestCall}><Video className="w-4 h-4" /> Test Call</Button>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Upcoming</h2>
        {upcoming.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {upcoming.map(m => (
              <Card key={m.id} hover>
                <h3 className="font-semibold text-slate-900 mb-2">{m.title}</h3>
                <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(m.scheduledStart).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(m.scheduledStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center gap-1 mb-4">
                  {m.participantIds.map(pid => {
                    const u = getUserById(pid);
                    return u && <Avatar key={pid} firstName={u.firstName} lastName={u.lastName} size="sm" className="-ml-1 first:ml-0 ring-2 ring-white" />;
                  })}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => navigate(`/app/calls/${m.id}`)}><Video className="w-4 h-4" /> Join</Button>
                  <Button size="sm" variant="ghost" onClick={() => handleCopy(m.meetingLink)}><Copy className="w-4 h-4" /> Copy Invite</Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Video className="w-8 h-8" />} title="No upcoming meetings" description="Create a booking with video visit type to schedule meetings" action={{ label: 'Start Test Call', onClick: handleTestCall }} />
        )}
      </div>

      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Past Meetings</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {past.map(m => {
              const hasAnalytics = meetingAnalytics.some(ma => ma.meetingId === m.id);
              return (
                <Card key={m.id}>
                  <h3 className="font-semibold text-slate-900 text-sm mb-1">{m.title}</h3>
                  <p className="text-xs text-slate-500 mb-3">{new Date(m.scheduledStart).toLocaleDateString()}</p>
                  {hasAnalytics && (
                    <Button size="sm" variant="outline" onClick={() => navigate(`/app/calls/${m.id}/summary`)}>
                      View Summary
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
