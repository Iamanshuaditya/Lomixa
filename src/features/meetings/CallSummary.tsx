import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Users, MessageSquare, Target, AlertTriangle, Calendar, TrendingUp, Download, ArrowLeft, CheckCircle } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export function CallSummary() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const navigate = useNavigate();
  const { meetings, getAnalyticsForMeeting, getUserById } = useStore();

  const meeting = meetings.find(m => m.id === meetingId);
  const analytics = meetingId ? getAnalyticsForMeeting(meetingId) : undefined;

  if (!meeting || !analytics) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Analytics not available</h2>
          <p className="text-slate-500 mb-4">Call summary is generated after ending a call.</p>
          <Button onClick={() => navigate('/app/calls')}>Back to Calls</Button>
        </div>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const talkTimeData = analytics.participants.map(p => ({
    name: p.name.split(' ')[0],
    value: p.talkTimePercent,
  }));

  const sentimentColors = { positive: 'text-emerald-600 bg-emerald-50', neutral: 'text-slate-600 bg-slate-50', mixed: 'text-amber-600 bg-amber-50' };

  return (
    <div className="space-y-6 animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/app/calls')} className="p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Call Summary</h1>
          <p className="text-slate-500 mt-1">{meeting.title}</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-slate-200/60 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1"><Clock className="w-3.5 h-3.5" /> Duration</div>
          <p className="text-2xl font-bold text-slate-900">{formatDuration(analytics.duration)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl border border-slate-200/60 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1"><Users className="w-3.5 h-3.5" /> Participants</div>
          <p className="text-2xl font-bold text-slate-900">{analytics.participants.length}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl border border-slate-200/60 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1"><TrendingUp className="w-3.5 h-3.5" /> Engagement</div>
          <p className="text-2xl font-bold text-slate-900">{analytics.engagementScore}%</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl border border-slate-200/60 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1"><MessageSquare className="w-3.5 h-3.5" /> Sentiment</div>
          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium capitalize ${sentimentColors[analytics.sentiment]}`}>
            {analytics.sentiment}
          </span>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Summary */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Meeting Summary</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{analytics.summary}</p>
        </Card>

        {/* Talk Time Distribution */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Talk Time Distribution</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={150}>
              <PieChart>
                <Pie data={talkTimeData} innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value">
                  {talkTimeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {analytics.participants.map((p, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-sm text-slate-700">{p.name}: {p.talkTimePercent}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Topics Discussed */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Topics Discussed</h3>
          <div className="flex flex-wrap gap-2">
            {analytics.topics.map((topic, i) => (
              <span key={i} className="px-3 py-1.5 rounded-xl bg-primary-50 text-primary-700 text-sm font-medium border border-primary-100">
                {topic}
              </span>
            ))}
          </div>
        </Card>

        {/* Participants */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Participants</h3>
          <div className="space-y-3">
            {analytics.participants.map((p, i) => {
              const user = getUserById(p.userId);
              return (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                  {user ? <Avatar firstName={user.firstName} lastName={user.lastName} /> : <div className="w-10 h-10 rounded-full bg-slate-300" />}
                  <div>
                    <p className="text-sm font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.role}</p>
                  </div>
                  <span className="ml-auto text-sm font-medium text-primary-600">{p.talkTimePercent}% talk time</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Action Items */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-primary-500" /> Action Items
          </h3>
          <div className="space-y-2">
            {analytics.actionItems.map((item, i) => (
              <div key={i} className="flex items-start gap-2 p-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-sm text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Risks & Concerns */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Risks & Concerns
          </h3>
          <div className="space-y-2">
            {analytics.risks.map((risk, i) => (
              <div key={i} className="flex items-start gap-2 p-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <span className="text-sm text-slate-700">{risk}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Follow-up */}
      {analytics.followUpDate && (
        <Card className="bg-gradient-to-r from-primary-50 to-cyan-50 border-primary-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center text-white">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Follow-up Recommended</h3>
              <p className="text-sm text-slate-600">{analytics.followUpRecommendation}</p>
              <p className="text-xs text-primary-600 mt-1 font-medium">Suggested date: {analytics.followUpDate}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => { navigator.clipboard.writeText(JSON.stringify(analytics, null, 2)); }}>
          <Download className="w-4 h-4" /> Export Summary
        </Button>
        <Button onClick={() => navigate('/app/calls')}>Back to Calls</Button>
      </div>
    </div>
  );
}
