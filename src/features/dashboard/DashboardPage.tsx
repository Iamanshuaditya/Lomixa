import React from 'react';
import { useStore } from '@/store';
import { PharmaDashboard } from './PharmaDashboard';
import { HospitalDashboard } from './HospitalDashboard';
import { DoctorDashboard } from './DoctorDashboard';
import { RepDashboard } from './RepDashboard';

export function DashboardPage() {
  const { currentUser } = useStore();
  if (!currentUser) return null;

  switch (currentUser.role) {
    case 'pharma_admin': return <PharmaDashboard />;
    case 'hospital_admin': return <HospitalDashboard />;
    case 'doctor': return <DoctorDashboard />;
    case 'sales_rep': return <RepDashboard />;
    default: return <div>Unknown role</div>;
  }
}
