import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login } = useStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = login(email, password);
    if (user) {
      toast('success', 'Welcome back!', `Signed in as ${user.firstName} ${user.lastName}`);
      navigate('/app/dashboard');
    } else {
      setError('Invalid email or password');
    }
  };

  const demoLogins = [
    { label: 'Aryan (Doctor)', email: 'aryan.doc@syntaxerreur.com', pass: '123asd123' },
    { label: 'Aryan (Hospital)', email: 'aryan.hosp@syntaxerreur.com', pass: '123asd123' },
    { label: 'Aryan (Pharma)', email: 'aryan.pharma@syntaxerreur.com', pass: '123asd123' },
    { label: 'Aryan (Rep)', email: 'aryan.rep@syntaxerreur.com', pass: '123asd123' },
    { label: 'Pharma Admin', email: 'sarah@medinova.com', pass: 'demo123' },
    { label: 'Hospital Admin', email: 'michael@metrogeneral.com', pass: 'demo123' },
    { label: 'Doctor', email: 'dr.patel@metrogeneral.com', pass: 'demo123' },
    { label: 'Sales Rep', email: 'alex@medinova.com', pass: 'demo123' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-cyan-50/30 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]" />
        <div className="relative text-white max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur">
              <Activity className="w-7 h-7" />
            </div>
            <span className="text-3xl font-bold">LOMIXA</span>
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Healthcare visit management, reimagined.</h1>
          <p className="text-white/70 text-lg leading-relaxed">
            Connect with doctors, schedule visits, join video calls, and track analytics — all in one platform.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-cyan-600 bg-clip-text text-transparent">LOMIXA</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome back</h2>
          <p className="text-slate-500 mb-8">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
              error={error ? ' ' : undefined}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                icon={<Lock className="w-4 h-4" />}
                error={error}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-300" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" size="lg">
              Sign In <ArrowRight className="w-5 h-5" />
            </Button>
          </form>

          {/* Demo quick logins */}
          <div className="mt-8">
            <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-3">Quick Demo Login</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {demoLogins.map(demo => (
                <motion.button
                  key={demo.email}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setEmail(demo.email);
                    setPassword(demo.pass);
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-primary-200 transition-all cursor-pointer"
                >
                  {demo.label}
                </motion.button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/onboarding" className="text-primary-600 font-semibold hover:text-primary-700">
              Get Started
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
