import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, Upload, Plus, Trash2, Building2, Stethoscope, Users, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/Toast';
import { generateId } from '@/lib/utils';

const specialties = ['Cardiology', 'Neurology', 'Oncology', 'Dermatology', 'Endocrinology', 'Pulmonology', 'Orthopedics', 'Gastroenterology', 'Psychiatry', 'Pediatrics'];
const countries = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Saudi Arabia', 'UAE', 'India'];

export function RegisterPage() {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { registerUser, addOrganization, addDoctorProfile, addRepProfile, login, organizations } = useStore();

  const [form, setForm] = useState<any>({
    orgName: '', firstName: '', middleName: '', lastName: '', email: '', phone: '', password: '',
    country: '', city: '', address: '', specialty: '', yearsOfExperience: '', title: '',
    jobTitle: '', organizationId: '', products: [{ name: '', category: '', form: '', description: '', indications: '', dosage: '' }],
  });

  const [files, setFiles] = useState<string[]>([]);
  const update = (key: string, value: any) => setForm((prev: any) => ({ ...prev, [key]: value }));

  const roleConfig: Record<string, { title: string; icon: React.ReactNode; color: string }> = {
    pharma: { title: 'Pharmaceutical Company', icon: <Building2 className="w-6 h-6" />, color: 'from-violet-500 to-purple-500' },
    hospital: { title: 'Hospital / Clinic', icon: <Stethoscope className="w-6 h-6" />, color: 'from-blue-500 to-indigo-500' },
    doctor: { title: 'Doctor', icon: <Users className="w-6 h-6" />, color: 'from-emerald-500 to-teal-500' },
    rep: { title: 'Sales Representative', icon: <Briefcase className="w-6 h-6" />, color: 'from-amber-500 to-orange-500' },
  };

  const config = roleConfig[role || ''] || roleConfig.pharma;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userId = `user-${generateId()}`;
    let orgId = form.organizationId;

    if (role === 'pharma' || role === 'hospital') {
      const org = addOrganization({
        name: form.orgName,
        type: role === 'pharma' ? 'pharma' : 'hospital',
        email: form.email,
        phone: form.phone,
        country: form.country,
        city: form.city,
        address: form.address,
        adminId: userId,
        createdAt: new Date().toISOString().split('T')[0],
      });
      orgId = org.id;
    }

    const userRole = role === 'pharma' ? 'pharma_admin' : role === 'hospital' ? 'hospital_admin' : role === 'doctor' ? 'doctor' : 'sales_rep';

    registerUser({
      id: userId,
      email: form.email,
      password: form.password,
      role: userRole,
      firstName: form.firstName,
      lastName: form.lastName,
      middleName: form.middleName,
      phone: form.phone,
      title: form.title || form.jobTitle,
      organizationId: orgId,
      createdAt: new Date().toISOString().split('T')[0],
    });

    if (role === 'doctor') {
      addDoctorProfile({
        userId,
        specialty: form.specialty,
        yearsOfExperience: parseInt(form.yearsOfExperience) || 0,
        rating: 0,
        totalConsultations: 0,
      });
    }

    if (role === 'rep') {
      addRepProfile({
        userId,
        organizationId: orgId,
        jobTitle: form.jobTitle,
        cities: form.city ? [form.city] : [],
        productIds: [],
        isActive: true,
      });
    }

    login(form.email, form.password);
    toast('success', 'Account Created!', 'Welcome to LOMIXA');
    navigate('/app/dashboard');
  };

  const addProduct = () => update('products', [...form.products, { name: '', category: '', form: '', description: '', indications: '', dosage: '' }]);
  const removeProduct = (idx: number) => update('products', form.products.filter((_: any, i: number) => i !== idx));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-cyan-50/30 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <Link to="/onboarding" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className={`bg-gradient-to-r ${config.color} p-8 text-white`}>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur">{config.icon}</div>
              <div>
                <h1 className="text-2xl font-bold">Register as {config.title}</h1>
                <p className="text-white/70 mt-1">Create your account to get started</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Org fields */}
            {(role === 'pharma' || role === 'hospital') && (
              <Input label="Organization Name" value={form.orgName} onChange={e => update('orgName', e.target.value)} placeholder="Enter organization name" required />
            )}

            {/* Name fields */}
            <div className="grid grid-cols-2 gap-4">
              {role === 'doctor' && (
                <Select label="Title" value={form.title} onChange={e => update('title', e.target.value)} options={[{ value: 'Dr.', label: 'Dr.' }, { value: 'Prof.', label: 'Prof.' }]} />
              )}
              {role === 'rep' && (
                <Input label="Job Title" value={form.jobTitle} onChange={e => update('jobTitle', e.target.value)} placeholder="e.g., Sales Rep" required />
              )}
              <Input label="First Name" value={form.firstName} onChange={e => update('firstName', e.target.value)} required />
              <Input label="Last Name" value={form.lastName} onChange={e => update('lastName', e.target.value)} required />
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-4">
              <Input label="Email" type="email" value={form.email} onChange={e => update('email', e.target.value)} required />
              <Input label="Phone" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} required />
            </div>

            <Input label="Password" type="password" value={form.password} onChange={e => update('password', e.target.value)} required />

            {/* Location */}
            <div className="grid grid-cols-2 gap-4">
              <Select label="Country" value={form.country} onChange={e => update('country', e.target.value)} options={countries.map(c => ({ value: c, label: c }))} />
              <Input label="City" value={form.city} onChange={e => update('city', e.target.value)} />
            </div>
            <Input label="Address" value={form.address} onChange={e => update('address', e.target.value)} />

            {/* Doctor specific */}
            {role === 'doctor' && (
              <div className="grid grid-cols-2 gap-4">
                <Select label="Specialty" value={form.specialty} onChange={e => update('specialty', e.target.value)} options={specialties.map(s => ({ value: s, label: s }))} />
                <Input label="Years of Experience" type="number" value={form.yearsOfExperience} onChange={e => update('yearsOfExperience', e.target.value)} />
              </div>
            )}

            {/* Rep specific */}
            {role === 'rep' && (
              <>
                <Select
                  label="Pharmaceutical Company"
                  value={form.organizationId}
                  onChange={e => update('organizationId', e.target.value)}
                  options={organizations.filter(o => o.type === 'pharma').map(o => ({ value: o.id, label: o.name }))}
                />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-700">Products</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={addProduct}>
                      <Plus className="w-4 h-4" /> Add Product
                    </Button>
                  </div>
                  {form.products.map((prod: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-3 relative">
                      {form.products.length > 1 && (
                        <button type="button" onClick={() => removeProduct(idx)} className="absolute top-3 right-3 text-slate-400 hover:text-red-500 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Product Name" value={prod.name} onChange={e => { const p = [...form.products]; p[idx].name = e.target.value; update('products', p); }} />
                        <Input label="Category" value={prod.category} onChange={e => { const p = [...form.products]; p[idx].category = e.target.value; update('products', p); }} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Form" value={prod.form} onChange={e => { const p = [...form.products]; p[idx].form = e.target.value; update('products', p); }} placeholder="Tablet, Capsule..." />
                        <Input label="Dosage" value={prod.dosage} onChange={e => { const p = [...form.products]; p[idx].dosage = e.target.value; update('products', p); }} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* File uploads (mock) */}
            {(role === 'pharma' || role === 'hospital') && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-700">Documents</p>
                {['Commercial Certificate', 'National Address', 'VAT Certificate'].map(doc => (
                  <div key={doc} className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-300 hover:border-primary-300 transition-colors">
                    <Upload className="w-5 h-5 text-slate-400" />
                    <span className="text-sm text-slate-600">{doc}</span>
                    <button
                      type="button"
                      onClick={() => { setFiles(prev => [...prev, doc]); toast('success', 'File Uploaded', `${doc} uploaded successfully`); }}
                      className="ml-auto text-xs text-primary-600 font-medium hover:text-primary-700 cursor-pointer"
                    >
                      {files.includes(doc) ? '✓ Uploaded' : 'Upload'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg">
              Create Account <ArrowRight className="w-5 h-5" />
            </Button>

            <p className="text-center text-sm text-slate-500">
              Already have an account? <Link to="/login" className="text-primary-600 font-semibold">Sign In</Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
