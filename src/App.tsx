import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from '@/components/ui/Toast';
import { AppShell } from '@/components/layout/AppShell';

// Public pages
import { LandingPage } from '@/features/landing/LandingPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { RegisterPage } from '@/features/auth/RegisterPage';

// App pages
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { BookingsPage } from '@/features/bookings/BookingsPage';
import { CallsPage } from '@/features/meetings/CallsPage';
import { MeetingRoom } from '@/features/meetings/MeetingRoom';
import { CallSummary } from '@/features/meetings/CallSummary';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

// Role-specific pages
import { TeamPage } from '@/features/pharma/TeamPage';
import { DoctorDiscoveryPage } from '@/features/pharma/DoctorDiscoveryPage';
import { BundlesPage } from '@/features/pharma/BundlesPage';
import { HospitalDoctorsPage } from '@/features/hospital/HospitalDoctorsPage';
import { PaymentsPage } from '@/features/hospital/PaymentsPage';
import { SchedulePage } from '@/features/doctor/SchedulePage';
import { InvoicesPage } from '@/features/doctor/InvoicesPage';
import { BookVisitPage } from '@/features/rep/BookVisitPage';
import { ProductsPage } from '@/features/rep/ProductsPage';
import { RepMeetingsPage } from '@/features/rep/MeetingsPage';

function App() {
  return (
    <ToastProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register/:role" element={<RegisterPage />} />

        {/* App Routes */}
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="calls" element={<CallsPage />} />
          <Route path="calls/:meetingId" element={<MeetingRoom />} />
          <Route path="calls/:meetingId/summary" element={<CallSummary />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />

          {/* Pharma */}
          <Route path="pharma/team" element={<TeamPage />} />
          <Route path="pharma/doctors" element={<DoctorDiscoveryPage />} />
          <Route path="pharma/bundles" element={<BundlesPage />} />

          {/* Hospital */}
          <Route path="hospital/doctors" element={<HospitalDoctorsPage />} />
          <Route path="hospital/payments" element={<PaymentsPage />} />

          {/* Doctor */}
          <Route path="doctor/schedule" element={<SchedulePage />} />
          <Route path="doctor/invoices" element={<InvoicesPage />} />

          {/* Rep */}
          <Route path="rep/book-visit" element={<BookVisitPage />} />
          <Route path="rep/products" element={<ProductsPage />} />
          <Route path="rep/meetings" element={<RepMeetingsPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}

export default App;
