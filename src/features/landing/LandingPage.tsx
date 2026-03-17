import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Calendar, Video, BarChart3, Shield, Users, ArrowRight, CheckCircle, Stethoscope, Building2, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-cyan-600 bg-clip-text text-transparent">LOMIXA</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/login')}>Sign In</Button>
            <Button onClick={() => navigate('/onboarding')}>Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-cyan-50 to-teal-50 opacity-50" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary-200 rounded-full blur-[100px] opacity-30 animate-float" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-cyan-200 rounded-full blur-[120px] opacity-20" />

        <div className="max-w-7xl mx-auto relative">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse-soft" />
                Next-Gen Healthcare Visit Management
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl lg:text-7xl font-bold text-slate-900 leading-tight tracking-tight"
            >
              Smarter visits.{' '}
              <span className="bg-gradient-to-r from-primary-600 to-cyan-500 bg-clip-text text-transparent">
                Better outcomes.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 text-xl text-slate-600 leading-relaxed max-w-2xl"
            >
              LOMIXA connects pharmaceutical companies, hospitals, doctors, and sales representatives in one seamless platform for managing healthcare visits, virtual consultations, and analytics.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Button size="lg" onClick={() => navigate('/onboarding')}>
                Start Free <ArrowRight className="w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
                Sign In
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-12 flex items-center gap-8 text-sm text-slate-500"
            >
              <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500" /> HIPAA Compliant</div>
              <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500" /> Real-time Analytics</div>
              <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500" /> Video Calls</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeUp} className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">Built for every role</h2>
            <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
              Whether you're a pharma company, hospital, doctor, or sales rep, LOMIXA adapts to your workflow.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Building2 className="w-6 h-6" />, title: 'Pharma Companies', desc: 'Manage teams, track visits, purchase bundles, and monitor rep performance.', color: 'from-violet-500 to-purple-500' },
              { icon: <Stethoscope className="w-6 h-6" />, title: 'Hospitals & Clinics', desc: 'Manage doctors, oversee bookings, track payments, and view utilization.', color: 'from-blue-500 to-indigo-500' },
              { icon: <Users className="w-6 h-6" />, title: 'Doctors', desc: 'Set availability, manage bookings, join virtual visits, and track earnings.', color: 'from-emerald-500 to-teal-500' },
              { icon: <Briefcase className="w-6 h-6" />, title: 'Sales Representatives', desc: 'Discover doctors, book visits, manage products, and share meeting links.', color: 'from-amber-500 to-orange-500' },
            ].map((role, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center text-white mb-4`}>
                  {role.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{role.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{role.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-gradient-to-br from-slate-50 to-primary-50/30">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeUp} className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">Everything you need</h2>
            <p className="mt-4 text-lg text-slate-500">Powerful features for modern healthcare visit management.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <Calendar className="w-6 h-6" />, title: 'Smart Scheduling', desc: 'Book visits with doctors based on real-time availability, specialty, and location.' },
              { icon: <Video className="w-6 h-6" />, title: 'Virtual Meetings', desc: 'Join video calls, share screens, take notes, and generate post-call analytics.' },
              { icon: <BarChart3 className="w-6 h-6" />, title: 'Rich Analytics', desc: 'Track visit performance, rep engagement, doctor utilization, and revenue trends.' },
              { icon: <Shield className="w-6 h-6" />, title: 'Role-based Access', desc: 'Tailored dashboards and permissions for every user role in the platform.' },
              { icon: <Users className="w-6 h-6" />, title: 'Team Management', desc: 'Manage teams, assign products, track subordinate activity, and monitor KPIs.' },
              { icon: <Activity className="w-6 h-6" />, title: 'Real-time Updates', desc: 'Instant notifications, live booking status updates, and activity feeds.' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            {...fadeUp}
            className="gradient-hero rounded-3xl p-12 text-center text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px]" />
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
              Join the healthcare visit management revolution. Sign up in minutes.
            </p>
            <Button
              size="lg"
              className="bg-white text-primary-700 hover:bg-white/90 shadow-xl"
              onClick={() => navigate('/onboarding')}
            >
              Get Started Now <ArrowRight className="w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary-500" />
            <span className="font-semibold text-slate-700">LOMIXA</span>
          </div>
          <p>&copy; 2024 LOMIXA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
