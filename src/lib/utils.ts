import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export function generateMeetingLink(meetingId: string): string {
  return `${window.location.origin}/app/calls/${meetingId}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function delay(ms: number = 300): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function getRoleBadgeColor(role: string): string {
  const colors: Record<string, string> = {
    pharma_admin: 'bg-violet-100 text-violet-700',
    hospital_admin: 'bg-blue-100 text-blue-700',
    doctor: 'bg-emerald-100 text-emerald-700',
    sales_rep: 'bg-amber-100 text-amber-700',
  };
  return colors[role] || 'bg-gray-100 text-gray-700';
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    pharma_admin: 'Pharma Admin',
    hospital_admin: 'Hospital Admin',
    doctor: 'Doctor',
    sales_rep: 'Sales Rep',
  };
  return labels[role] || role;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    rescheduled: 'bg-purple-100 text-purple-700 border-purple-200',
    paid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    overdue: 'bg-red-100 text-red-700 border-red-200',
  };
  return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
}
