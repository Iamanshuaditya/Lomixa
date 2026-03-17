import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Video, VideoOff, Monitor, MonitorOff, Phone, Copy,
  MessageSquare, Users, FileText, Send, Clock, Circle, ChevronRight
} from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/components/ui/Toast';
import { cn, generateId } from '@/lib/utils';

type SidePanel = 'chat' | 'participants' | 'notes' | null;

export function MeetingRoom() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, meetings, updateMeeting, addMeetingAnalytics, getUserById, getDoctorProfile, getRepProfile, bookings, products, updateBooking } = useStore();

  const meeting = meetings.find(m => m.id === meetingId);
  const booking = meeting?.bookingId ? bookings.find(b => b.id === meeting.bookingId) : null;

  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [sidePanel, setSidePanel] = useState<SidePanel>(null);
  const [chatInput, setChatInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [callTime, setCallTime] = useState(0);
  const [callActive, setCallActive] = useState(false);
  const [chatMessages, setChatMessages] = useState(meeting?.chatMessages || []);
  const [notes, setNotes] = useState<string[]>(meeting?.notes || []);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Start the call automatically
    if (meeting && !callActive) {
      setCallActive(true);
      updateMeeting(meeting.id, { status: 'in-progress', actualStart: new Date().toISOString() });
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [meeting]);

  useEffect(() => {
    if (callActive) {
      timerRef.current = window.setInterval(() => setCallTime(t => t + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [callActive]);

  // Try to access camera
  useEffect(() => {
    if (isCameraOn && videoRef.current) {
      navigator.mediaDevices?.getUserMedia({ video: true, audio: false })
        .then(stream => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(() => {
          // Camera not available, that's ok for prototype
        });
    } else if (!isCameraOn && videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
  }, [isCameraOn]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? `${h}:` : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSendChat = () => {
    if (!chatInput.trim() || !currentUser) return;
    const msg = {
      id: generateId(),
      senderId: currentUser.id,
      senderName: `${currentUser.firstName} ${currentUser.lastName}`,
      content: chatInput,
      timestamp: new Date().toLocaleTimeString(),
    };
    setChatMessages(prev => [...prev, msg]);
    setChatInput('');
  };

  const handleAddNote = () => {
    if (!noteInput.trim()) return;
    setNotes(prev => [...prev, noteInput]);
    setNoteInput('');
  };

  const handleEndCall = () => {
    if (!meeting || !currentUser) return;

    setCallActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    // Stop camera
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
    }

    updateMeeting(meeting.id, {
      status: 'completed',
      actualEnd: new Date().toISOString(),
      chatMessages,
      notes,
    });

    if (booking) {
      updateBooking(booking.id, { status: 'completed' });
    }

    // Generate analytics
    const participants = meeting.participantIds.map(pid => {
      const user = getUserById(pid);
      if (!user) return { userId: pid, name: 'Unknown', role: 'Unknown', talkTimePercent: 50 };
      const dp = getDoctorProfile(pid);
      const rp = getRepProfile(pid);
      return {
        userId: pid,
        name: `${user.firstName} ${user.lastName}`,
        role: dp ? 'Doctor' : rp ? 'Sales Rep' : 'Participant',
        talkTimePercent: Math.floor(30 + Math.random() * 40),
      };
    });

    // Normalize talk time
    const total = participants.reduce((s, p) => s + p.talkTimePercent, 0);
    participants.forEach(p => p.talkTimePercent = Math.round((p.talkTimePercent / total) * 100));

    const bookingProducts = booking ? products.filter(p => booking.productIds.includes(p.id)) : [];
    const productNames = bookingProducts.map(p => p.name);

    const summaryTemplates = [
      `Productive meeting discussing ${productNames.join(' and ') || 'healthcare solutions'}. Key clinical data was reviewed and next steps were agreed upon.`,
      `Comprehensive review session covering ${productNames.join(', ') || 'treatment options'}. Both parties expressed satisfaction with the discussion outcomes.`,
      `Insightful consultation about ${productNames.join(' and ') || 'medical products'}. Action items were defined and follow-up was scheduled.`,
    ];

    addMeetingAnalytics({
      meetingId: meeting.id,
      duration: callTime,
      participants,
      summary: summaryTemplates[Math.floor(Math.random() * summaryTemplates.length)],
      topics: [
        ...(productNames.length > 0 ? [`${productNames[0]} efficacy`] : ['Product discussion']),
        'Clinical data review',
        'Patient outcomes',
        'Dosage optimization',
        'Market positioning',
      ].slice(0, 4),
      actionItems: [
        'Send updated clinical trial data within 48 hours',
        'Schedule follow-up meeting in 2 weeks',
        'Share patient case studies documentation',
      ],
      risks: [
        'Competitor products gaining market share in this segment',
        'Pending regulatory updates may affect prescribing patterns',
      ],
      sentiment: 'positive',
      followUpDate: (() => { const d = new Date(); d.setDate(d.getDate() + 14); return d.toISOString().split('T')[0]; })(),
      followUpRecommendation: 'Send requested data promptly and maintain engagement with scheduled follow-up',
      engagementScore: Math.floor(70 + Math.random() * 25),
    });

    toast('success', 'Call Ended', 'Call analytics have been generated');
    navigate(`/app/calls/${meeting.id}/summary`);
  };

  const handleCopyLink = () => {
    const link = meeting?.meetingLink || `${window.location.origin}/app/calls/${meetingId}`;
    navigator.clipboard.writeText(link);
    toast('success', 'Meeting link copied!');
  };

  if (!meeting) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Meeting not found</h2>
          <p className="text-slate-500 mb-4">This meeting link may be invalid or expired.</p>
          <Button onClick={() => navigate('/app/calls')}>Back to Calls</Button>
        </div>
      </div>
    );
  }

  const otherParticipants = meeting.participantIds.filter(id => id !== currentUser?.id).map(id => getUserById(id)).filter(Boolean);

  return (
    <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 bg-slate-800/80 backdrop-blur border-b border-slate-700">
        <div className="flex items-center gap-4">
          <h2 className="text-white font-semibold">{meeting.title}</h2>
          {isRecording && (
            <span className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
              <Circle className="w-2 h-2 fill-red-500 text-red-500 animate-pulse" /> REC
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2 text-slate-300 text-sm font-mono">
            <Clock className="w-4 h-4" /> {formatTime(callTime)}
          </span>
          <button onClick={handleCopyLink} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 text-sm hover:bg-slate-600 transition-colors cursor-pointer">
            <Copy className="w-4 h-4" /> Copy Link
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video area */}
        <div className="flex-1 p-4 flex flex-col">
          <div className="flex-1 grid grid-cols-2 gap-4">
            {/* Self video */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative rounded-2xl overflow-hidden bg-slate-800 flex items-center justify-center"
            >
              {isCameraOn ? (
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Avatar firstName={currentUser?.firstName || 'U'} lastName={currentUser?.lastName || 'U'} size="xl" />
                  <p className="text-white text-sm font-medium">{currentUser?.firstName} {currentUser?.lastName}</p>
                </div>
              )}
              {!isCameraOn && (
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/50" />
              )}
              <div className="absolute bottom-3 left-3 px-2 py-1 rounded-lg bg-slate-900/70 text-white text-xs font-medium backdrop-blur">
                {currentUser?.firstName} (You)
              </div>
              {!isMicOn && (
                <div className="absolute bottom-3 right-3 p-1.5 rounded-full bg-red-500/80">
                  <MicOff className="w-3 h-3 text-white" />
                </div>
              )}
            </motion.div>

            {/* Other participants */}
            {otherParticipants.map(user => user && (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="relative rounded-2xl overflow-hidden bg-slate-800 flex items-center justify-center"
              >
                <div className="flex flex-col items-center gap-3">
                  <Avatar firstName={user.firstName} lastName={user.lastName} size="xl" />
                  <p className="text-white text-sm font-medium">{user.title || ''} {user.firstName} {user.lastName}</p>
                </div>
                <div className="absolute bottom-3 left-3 px-2 py-1 rounded-lg bg-slate-900/70 text-white text-xs font-medium backdrop-blur">
                  {user.firstName} {user.lastName}
                </div>
              </motion.div>
            ))}

            {otherParticipants.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl bg-slate-800 flex items-center justify-center"
              >
                <div className="text-center text-slate-500">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Waiting for participants...</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Side Panel */}
        <AnimatePresence>
          {sidePanel && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-slate-800 border-l border-slate-700 flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-slate-700">
                <h3 className="text-white font-semibold capitalize">{sidePanel}</h3>
              </div>

              {sidePanel === 'chat' && (
                <>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {chatMessages.map(msg => (
                      <div key={msg.id} className={cn('flex flex-col', msg.senderId === currentUser?.id ? 'items-end' : 'items-start')}>
                        <p className="text-xs text-slate-400 mb-1">{msg.senderName} · {msg.timestamp}</p>
                        <div className={cn(
                          'px-3 py-2 rounded-xl text-sm max-w-[80%]',
                          msg.senderId === currentUser?.id ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-200'
                        )}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {chatMessages.length === 0 && <p className="text-sm text-slate-500 text-center py-8">No messages yet</p>}
                  </div>
                  <div className="p-3 border-t border-slate-700">
                    <div className="flex gap-2">
                      <input
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                        placeholder="Type a message..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-700 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      />
                      <button onClick={handleSendChat} className="p-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 cursor-pointer">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {sidePanel === 'participants' && (
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {meeting.participantIds.map(pid => {
                    const user = getUserById(pid);
                    if (!user) return null;
                    return (
                      <div key={pid} className="flex items-center gap-3 p-3 rounded-xl bg-slate-700/50">
                        <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
                        <div>
                          <p className="text-sm text-white font-medium">{user.firstName} {user.lastName}</p>
                          <p className="text-xs text-slate-400">{pid === currentUser?.id ? 'You' : 'Participant'}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {sidePanel === 'notes' && (
                <>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {notes.map((note, i) => (
                      <div key={i} className="px-3 py-2 rounded-xl bg-slate-700/50 text-sm text-slate-200">
                        {note}
                      </div>
                    ))}
                    {notes.length === 0 && <p className="text-sm text-slate-500 text-center py-8">No notes yet</p>}
                  </div>
                  <div className="p-3 border-t border-slate-700">
                    <div className="flex gap-2">
                      <input
                        value={noteInput}
                        onChange={e => setNoteInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                        placeholder="Add a note..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-700 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      />
                      <button onClick={handleAddNote} className="p-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 cursor-pointer">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom controls */}
      <div className="flex items-center justify-center gap-3 py-4 bg-slate-800/80 backdrop-blur border-t border-slate-700">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsMicOn(!isMicOn)}
          className={cn(
            'p-4 rounded-2xl transition-colors cursor-pointer',
            isMicOn ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-red-500 text-white hover:bg-red-600'
          )}
        >
          {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsCameraOn(!isCameraOn)}
          className={cn(
            'p-4 rounded-2xl transition-colors cursor-pointer',
            isCameraOn ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-red-500 text-white hover:bg-red-600'
          )}
        >
          {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsScreenSharing(!isScreenSharing)}
          className={cn(
            'p-4 rounded-2xl transition-colors cursor-pointer',
            isScreenSharing ? 'bg-primary-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
          )}
        >
          {isScreenSharing ? <Monitor className="w-5 h-5" /> : <MonitorOff className="w-5 h-5" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsRecording(!isRecording)}
          className={cn(
            'p-4 rounded-2xl transition-colors cursor-pointer',
            isRecording ? 'bg-red-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
          )}
        >
          <Circle className={cn('w-5 h-5', isRecording && 'fill-current animate-pulse')} />
        </motion.button>

        <div className="w-px h-8 bg-slate-700 mx-2" />

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSidePanel(sidePanel === 'chat' ? null : 'chat')}
          className={cn('p-4 rounded-2xl transition-colors cursor-pointer', sidePanel === 'chat' ? 'bg-primary-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600')}
        >
          <MessageSquare className="w-5 h-5" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSidePanel(sidePanel === 'participants' ? null : 'participants')}
          className={cn('p-4 rounded-2xl transition-colors cursor-pointer', sidePanel === 'participants' ? 'bg-primary-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600')}
        >
          <Users className="w-5 h-5" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSidePanel(sidePanel === 'notes' ? null : 'notes')}
          className={cn('p-4 rounded-2xl transition-colors cursor-pointer', sidePanel === 'notes' ? 'bg-primary-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600')}
        >
          <FileText className="w-5 h-5" />
        </motion.button>

        <div className="w-px h-8 bg-slate-700 mx-2" />

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleEndCall}
          className="px-6 py-4 rounded-2xl bg-red-500 text-white hover:bg-red-600 transition-colors cursor-pointer flex items-center gap-2 font-semibold"
        >
          <Phone className="w-5 h-5 rotate-[135deg]" /> End Call
        </motion.button>
      </div>
    </div>
  );
}
