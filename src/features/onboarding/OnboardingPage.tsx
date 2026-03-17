import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Calendar, Users, Video, BarChart3, ChevronRight, ChevronLeft, Building2, Stethoscope, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const slides = [
  {
    icon: <Activity className="w-16 h-16" />,
    title: 'Welcome to LOMIXA',
    desc: 'The next-generation healthcare visit management platform that connects pharma companies, hospitals, doctors, and sales representatives.',
    gradient: 'from-primary-500 to-cyan-500',
  },
  {
    icon: <Calendar className="w-16 h-16" />,
    title: 'Book Smarter Visits',
    desc: 'Discover doctors, check availability, and book visits across specialties and locations with just a few clicks.',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    icon: <Users className="w-16 h-16" />,
    title: 'Manage Everyone',
    desc: 'Manage doctors, reps, teams, and schedules from a single unified platform with role-based views.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: <Video className="w-16 h-16" />,
    title: 'Virtual Meetings',
    desc: 'Join video calls, share meeting links, take notes, and collaborate in real-time from anywhere.',
    gradient: 'from-blue-500 to-indigo-500',
  },
  {
    icon: <BarChart3 className="w-16 h-16" />,
    title: 'Analytics & Insights',
    desc: 'Track visit analytics, post-call summaries, rep performance, and revenue with powerful dashboards.',
    gradient: 'from-amber-500 to-orange-500',
  },
];

const roles = [
  { id: 'pharma', icon: <Building2 className="w-8 h-8" />, label: 'Pharmaceutical Company', desc: 'Manage reps, track visits, purchase bundles', path: '/register/pharma', color: 'from-violet-500 to-purple-500' },
  { id: 'hospital', icon: <Stethoscope className="w-8 h-8" />, label: 'Hospital / Clinic', desc: 'Manage doctors, oversee bookings, track payments', path: '/register/hospital', color: 'from-blue-500 to-indigo-500' },
  { id: 'doctor', icon: <Users className="w-8 h-8" />, label: 'Doctor', desc: 'Set availability, join visits, track earnings', path: '/register/doctor', color: 'from-emerald-500 to-teal-500' },
  { id: 'rep', icon: <Briefcase className="w-8 h-8" />, label: 'Sales Representative', desc: 'Book visits, manage products, share meeting links', path: '/register/rep', color: 'from-amber-500 to-orange-500' },
];

export function OnboardingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  const isLastSlide = currentSlide === slides.length;
  const showRoleSelection = currentSlide === slides.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-cyan-50/30 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-slate-200/60 overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {!showRoleSelection ? (
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="p-12 text-center"
            >
              <div className={`w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br ${slides[currentSlide].gradient} flex items-center justify-center text-white mb-8`}>
                {slides[currentSlide].icon}
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">{slides[currentSlide].title}</h2>
              <p className="text-slate-500 text-lg leading-relaxed max-w-md mx-auto">{slides[currentSlide].desc}</p>
            </motion.div>
          ) : (
            <motion.div
              key="roles"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="p-8"
            >
              <h2 className="text-2xl font-bold text-slate-900 text-center mb-2">Choose Your Role</h2>
              <p className="text-slate-500 text-center mb-8">Select how you'll be using LOMIXA</p>
              <div className="grid grid-cols-2 gap-4">
                {roles.map(role => (
                  <motion.button
                    key={role.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate(role.path)}
                    className="p-5 rounded-2xl border-2 border-slate-200 hover:border-primary-300 hover:bg-primary-50/50 transition-all duration-200 text-left cursor-pointer"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center text-white mb-3`}>
                      {role.icon}
                    </div>
                    <h3 className="font-semibold text-slate-900 text-sm">{role.label}</h3>
                    <p className="text-xs text-slate-500 mt-1">{role.desc}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        <div className="px-8 py-6 border-t border-slate-100 flex items-center justify-between">
          <div className="flex gap-2">
            {[...slides, null].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  i === currentSlide ? 'bg-primary-500 w-8' : 'bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-3">
            {currentSlide > 0 && (
              <Button variant="ghost" onClick={() => setCurrentSlide(currentSlide - 1)}>
                <ChevronLeft className="w-4 h-4" /> Back
              </Button>
            )}
            {!showRoleSelection && (
              <Button onClick={() => setCurrentSlide(currentSlide + 1)}>
                {currentSlide === slides.length - 1 ? 'Choose Role' : 'Next'} <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Skip to login */}
        <div className="px-8 pb-6 text-center">
          <button onClick={() => navigate('/login')} className="text-sm text-slate-500 hover:text-primary-600 transition-colors cursor-pointer">
            Already have an account? Sign In
          </button>
        </div>
      </motion.div>
    </div>
  );
}
