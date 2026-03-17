import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Video, Clock, Calendar, Copy, Users, TrendingUp, MessageSquare, Target, BarChart3, FileText, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Card, StatCard } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

type Tab = 'overview' | 'upcoming' | 'history';

export function CallsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, meetings, addMeeting, getUserById, meetingAnalytics, bookings } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  if (!currentUser) return null;

  const myMeetings = meetings.filter(m => m.participantIds.includes(currentUser.id));
  const upcoming = myMeetings.filter(m => m.status === 'scheduled').sort((a, b) => a.scheduledStart.localeCompare(b.scheduledStart));
  const past = myMeetings.filter(m => m.status === 'completed').sort((a, b) => b.scheduledStart.localeCompare(a.scheduledStart));
  const inProgress = myMeetings.filter(m => m.status === 'in-progress');

  // Aggregate stats
  const totalCalls = past.length;
  const totalDuration = meetingAnalytics
    .filter(ma => past.some(m => m.id === ma.meetingId))
    .reduce((sum, ma) => sum + ma.duration, 0);
  const avgEngagement = meetingAnalytics.length > 0
    ? Math.round(meetingAnalytics.filter(ma => past.some(m => m.id === ma.meetingId)).reduce((sum, ma) => sum + ma.engagementScore, 0) / Math.max(meetingAnalytics.filter(ma => past.some(m => m.id === ma.meetingId)).length, 1))
    : 0;
  const totalActionItems = meetingAnalytics
    .filter(ma => past.some(m => m.id === ma.meetingId))
    .reduce((sum, ma) => sum + ma.actionItems.length, 0);

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  };

  const handleStartTestCall = () => {
    const meeting = addMeeting({
      title: 'Test Meeting Room',
      hostId: currentUser.id,
      participantIds: [currentUser.id],
      scheduledStart: new Date().toISOString(),
      status: 'scheduled',
      meetingLink: '',
      chatMessages: [],
      notes: [],
    });
    navigate(`/app/calls/${meeting.id}`);
  };

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link || window.location.origin);
    toast('success', 'Link copied!');
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'upcoming', label: 'Upcoming', count: upcoming.length + inProgress.length },
    { key: 'history', label: 'Call History', count: past.length },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calls & Meetings</h1>
          <p className="text-slate-500 mt-1">Manage calls, view reports, and track outcomes</p>
        </div>
        <Button onClick={handleStartTestCall}>
          <Video className="w-4 h-4" /> Start Test Call
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer',
              activeTab === tab.key
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            )}
          >
            {tab.label} {tab.count !== undefined && `(${tab.count})`}
          </button>
        ))}
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {activeTab === 'overview' && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Calls" value={totalCalls} icon={<Video className="w-5 h-5" />} color="primary" />
            <StatCard label="Total Time" value={formatDuration(totalDuration)} icon={<Clock className="w-5 h-5" />} color="blue" />
            <StatCard label="Avg Engagement" value={`${avgEngagement}%`} icon={<TrendingUp className="w-5 h-5" />} color="emerald" trend={{ value: avgEngagement > 80 ? 'Excellent' : 'Good', positive: avgEngagement > 70 }} />
            <StatCard label="Action Items" value={totalActionItems} icon={<Target className="w-5 h-5" />} color="violet" />
          </div>

          {/* Active calls */}
          {inProgress.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Active Calls
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {inProgress.map(m => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5">
                    <h3 className="font-semibold text-slate-900">{m.title}</h3>
                    <Button size="sm" className="mt-3" onClick={() => navigate(`/app/calls/${m.id}`)}>
                      <Video className="w-4 h-4" /> Rejoin
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Next upcoming */}
          {upcoming.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate-900">Next Up</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('upcoming')}>View All <ArrowRight className="w-4 h-4" /></Button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {upcoming.slice(0, 2).map((m, i) => {
                  const participants = m.participantIds.map(id => getUserById(id)).filter(Boolean);
                  return (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <Card hover>
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-slate-900 text-sm">{m.title}</h3>
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">Scheduled</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(m.scheduledStart).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(m.scheduledStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="flex items-center gap-1 mb-4">
                          {participants.slice(0, 4).map(u => u && (
                            <Avatar key={u.id} firstName={u.firstName} lastName={u.lastName} size="sm" className="-ml-1 first:ml-0 ring-2 ring-white" />
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => navigate(`/app/calls/${m.id}`)}><Video className="w-4 h-4" /> Join</Button>
                          <Button size="sm" variant="ghost" onClick={() => handleCopyLink(m.meetingLink)}><Copy className="w-4 h-4" /> Copy Link</Button>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent call reports */}
          {past.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate-900">Recent Call Reports</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('history')}>View All <ArrowRight className="w-4 h-4" /></Button>
              </div>
              <div className="space-y-3">
                {past.slice(0, 5).map((m, i) => {
                  const analytics = meetingAnalytics.find(ma => ma.meetingId === m.id);
                  const participants = m.participantIds.map(id => getUserById(id)).filter(Boolean);
                  const booking = m.bookingId ? bookings.find(b => b.id === m.bookingId) : null;
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      onClick={() => analytics ? navigate(`/app/calls/${m.id}/summary`) : undefined}
                      className={cn(
                        'bg-white rounded-2xl border border-slate-200/60 p-5 transition-all',
                        analytics && 'hover:shadow-md hover:border-primary-200 cursor-pointer'
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-100 to-cyan-100 flex items-center justify-center shrink-0">
                          <Video className="w-5 h-5 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-slate-900 text-sm">{m.title}</h3>
                              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(m.scheduledStart).toLocaleDateString()}</span>
                                {analytics && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDuration(analytics.duration)}</span>}
                                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {participants.length} participants</span>
                              </div>
                            </div>
                            {analytics && (
                              <div className="flex items-center gap-2 shrink-0">
                                <div className={cn(
                                  'px-2.5 py-1 rounded-full text-xs font-medium',
                                  analytics.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700' :
                                  analytics.sentiment === 'mixed' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                                )}>
                                  {analytics.sentiment}
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-primary-600">{analytics.engagementScore}%</p>
                                  <p className="text-xs text-slate-400">engagement</p>
                                </div>
                              </div>
                            )}
                          </div>

                          {analytics && (
                            <div className="mt-3 pt-3 border-t border-slate-100">
                              <p className="text-sm text-slate-600 line-clamp-2 mb-2">{analytics.summary}</p>
                              <div className="flex items-center gap-4 text-xs text-slate-500">
                                <span className="flex items-center gap-1"><Target className="w-3 h-3 text-primary-500" /> {analytics.actionItems.length} action items</span>
                                <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-amber-500" /> {analytics.risks.length} risks</span>
                                <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3 text-blue-500" /> {analytics.topics.length} topics</span>
                                {analytics.followUpDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-emerald-500" /> Follow-up: {analytics.followUpDate}</span>}
                              </div>
                            </div>
                          )}

                          {!analytics && m.notes.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-100">
                              <p className="text-xs text-slate-400 mb-1">Call Notes:</p>
                              <ul className="space-y-0.5">
                                {m.notes.slice(0, 3).map((n, ni) => (
                                  <li key={ni} className="text-sm text-slate-600 flex items-start gap-1.5">
                                    <CheckCircle className="w-3 h-3 text-emerald-500 mt-1 shrink-0" /> {n}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {past.length === 0 && upcoming.length === 0 && (
            <EmptyState
              icon={<Video className="w-8 h-8" />}
              title="No calls yet"
              description="Start a test call to try the meeting room, or create a video booking."
              action={{ label: 'Start Test Call', onClick: handleStartTestCall }}
            />
          )}
        </>
      )}

      {/* ═══ UPCOMING TAB ═══ */}
      {activeTab === 'upcoming' && (
        <>
          {inProgress.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Active Now
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {inProgress.map(m => (
                  <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5">
                    <h3 className="font-semibold text-slate-900">{m.title}</h3>
                    <Button size="sm" className="mt-3" onClick={() => navigate(`/app/calls/${m.id}`)}>
                      <Video className="w-4 h-4" /> Rejoin
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {upcoming.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {upcoming.map((m, i) => {
                const participants = m.participantIds.map(id => getUserById(id)).filter(Boolean);
                return (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <Card hover>
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-slate-900 text-sm">{m.title}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">Scheduled</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(m.scheduledStart).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(m.scheduledStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-4">
                        {participants.slice(0, 4).map(u => u && (
                          <Avatar key={u.id} firstName={u.firstName} lastName={u.lastName} size="sm" className="-ml-1 first:ml-0 ring-2 ring-white" />
                        ))}
                        {participants.length > 4 && <span className="text-xs text-slate-500 ml-2">+{participants.length - 4}</span>}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => navigate(`/app/calls/${m.id}`)}><Video className="w-4 h-4" /> Join</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleCopyLink(m.meetingLink)}><Copy className="w-4 h-4" /> Copy Link</Button>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={<Video className="w-8 h-8" />} title="No upcoming meetings" description="Start a test call or create a booking with a video visit type." action={{ label: 'Start Test Call', onClick: handleStartTestCall }} />
          )}
        </>
      )}

      {/* ═══ CALL HISTORY TAB ═══ */}
      {activeTab === 'history' && (
        <>
          {past.length > 0 ? (
            <div className="space-y-3">
              {past.map((m, i) => {
                const analytics = meetingAnalytics.find(ma => ma.meetingId === m.id);
                const participants = m.participantIds.map(id => getUserById(id)).filter(Boolean);
                const booking = m.bookingId ? bookings.find(b => b.id === m.bookingId) : null;

                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden"
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center shrink-0">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-slate-900">{m.title}</h3>
                              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(m.scheduledStart).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                {m.actualStart && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(m.actualStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                {analytics && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Duration: {formatDuration(analytics.duration)}</span>}
                              </div>
                            </div>
                            {analytics && (
                              <div className="flex items-center gap-3 shrink-0">
                                <div className={cn(
                                  'px-3 py-1 rounded-full text-xs font-semibold capitalize',
                                  analytics.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700' :
                                  analytics.sentiment === 'mixed' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                                )}>
                                  {analytics.sentiment}
                                </div>
                                <div className="text-center px-3 py-1 rounded-xl bg-primary-50 border border-primary-100">
                                  <p className="text-lg font-bold text-primary-600">{analytics.engagementScore}%</p>
                                  <p className="text-xs text-primary-400">score</p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Participants */}
                          <div className="flex items-center gap-2 mt-3">
                            <span className="text-xs text-slate-400">Participants:</span>
                            <div className="flex items-center gap-1">
                              {participants.map(u => u && (
                                <Avatar key={u.id} firstName={u.firstName} lastName={u.lastName} size="sm" className="-ml-0.5 first:ml-0 ring-2 ring-white" />
                              ))}
                            </div>
                            <span className="text-xs text-slate-500">{participants.map(u => u ? `${u.firstName} ${u.lastName}` : '').join(', ')}</span>
                          </div>

                          {/* Analytics summary */}
                          {analytics && (
                            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                              <p className="text-sm text-slate-600">{analytics.summary}</p>

                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-2">
                                <div className="px-3 py-2 rounded-xl bg-slate-50">
                                  <p className="text-xs text-slate-400">Topics</p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {analytics.topics.slice(0, 3).map((t, ti) => (
                                      <span key={ti} className="px-1.5 py-0.5 rounded bg-primary-50 text-primary-700 text-xs">{t}</span>
                                    ))}
                                  </div>
                                </div>
                                <div className="px-3 py-2 rounded-xl bg-slate-50">
                                  <p className="text-xs text-slate-400">Action Items</p>
                                  <ul className="mt-1 space-y-0.5">
                                    {analytics.actionItems.slice(0, 2).map((a, ai) => (
                                      <li key={ai} className="text-xs text-slate-600 flex items-start gap-1">
                                        <CheckCircle className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" /> <span className="line-clamp-1">{a}</span>
                                      </li>
                                    ))}
                                    {analytics.actionItems.length > 2 && <li className="text-xs text-primary-500">+{analytics.actionItems.length - 2} more</li>}
                                  </ul>
                                </div>
                                <div className="px-3 py-2 rounded-xl bg-slate-50">
                                  <p className="text-xs text-slate-400">Risks</p>
                                  <ul className="mt-1 space-y-0.5">
                                    {analytics.risks.slice(0, 2).map((r, ri) => (
                                      <li key={ri} className="text-xs text-slate-600 flex items-start gap-1">
                                        <AlertTriangle className="w-3 h-3 text-amber-500 mt-0.5 shrink-0" /> <span className="line-clamp-1">{r}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="px-3 py-2 rounded-xl bg-slate-50">
                                  <p className="text-xs text-slate-400">Follow-up</p>
                                  {analytics.followUpDate ? (
                                    <p className="text-xs text-emerald-600 font-medium mt-1">{analytics.followUpDate}</p>
                                  ) : (
                                    <p className="text-xs text-slate-400 mt-1">None set</p>
                                  )}
                                </div>
                              </div>

                              <Button size="sm" variant="outline" onClick={() => navigate(`/app/calls/${m.id}/summary`)} className="mt-2">
                                <BarChart3 className="w-4 h-4" /> View Full Report
                              </Button>
                            </div>
                          )}

                          {/* No analytics but has notes */}
                          {!analytics && m.notes.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-100">
                              <p className="text-xs text-slate-400 mb-1">Call Notes:</p>
                              <ul className="space-y-1">
                                {m.notes.map((n, ni) => (
                                  <li key={ni} className="text-sm text-slate-600 flex items-start gap-1.5">
                                    <CheckCircle className="w-3 h-3 text-emerald-500 mt-1 shrink-0" /> {n}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Chat messages preview */}
                          {m.chatMessages.length > 0 && (
                            <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                              <MessageSquare className="w-3 h-3" /> {m.chatMessages.length} chat messages
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="w-8 h-8" />}
              title="No call history"
              description="Completed calls and their reports will appear here."
              action={{ label: 'Start Test Call', onClick: handleStartTestCall }}
            />
          )}
        </>
      )}
    </div>
  );
}
