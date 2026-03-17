export type UserRole = 'pharma_admin' | 'hospital_admin' | 'doctor' | 'sales_rep';

export type VisitType = 'in-person' | 'video' | 'voice' | 'text';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
export type InvoiceStatus = 'pending' | 'paid' | 'overdue';
export type NotificationType = 'booking_request' | 'booking_confirmed' | 'booking_cancelled' | 'call_starting' | 'invoice_available' | 'invitation_sent' | 'invitation_accepted';

export interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  middleName?: string;
  phone: string;
  avatar?: string;
  title?: string;
  organizationId?: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  type: 'pharma' | 'hospital';
  email: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  adminId: string;
  createdAt: string;
}

export interface DoctorProfile {
  id: string;
  userId: string;
  specialty: string;
  yearsOfExperience: number;
  hospitalId?: string;
  department?: string;
  bio?: string;
  rating: number;
  totalConsultations: number;
  tags?: string[];
}

export interface RepProfile {
  id: string;
  userId: string;
  organizationId: string;
  jobTitle: string;
  assignedRegion?: string;
  cities: string[];
  productIds: string[];
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  form: string;
  description: string;
  indications: string;
  dosage: string;
  repId: string;
  organizationId: string;
  isArchived: boolean;
}

export interface AvailabilitySlot {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  visitTypes: VisitType[];
  isRecurring: boolean;
  isBlocked: boolean;
  isBooked: boolean;
}

export interface Booking {
  id: string;
  title: string;
  repId: string;
  doctorId: string;
  hospitalId?: string;
  organizationId?: string;
  visitType: VisitType;
  date: string;
  time: string;
  duration: number;
  status: BookingStatus;
  notes?: string;
  meetingId?: string;
  meetingLink?: string;
  productIds: string[];
  followUpActions?: string[];
  consultationNotes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Meeting {
  id: string;
  title: string;
  bookingId?: string;
  hostId: string;
  participantIds: string[];
  scheduledStart: string;
  scheduledEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  meetingLink: string;
  chatMessages: ChatMessage[];
  notes: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
}

export interface MeetingAnalytics {
  id: string;
  meetingId: string;
  duration: number;
  participants: { userId: string; name: string; role: string; talkTimePercent: number }[];
  summary: string;
  topics: string[];
  actionItems: string[];
  risks: string[];
  sentiment: 'positive' | 'neutral' | 'mixed';
  followUpDate?: string;
  followUpRecommendation?: string;
  engagementScore: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  bookingId: string;
  doctorId: string;
  hospitalId?: string;
  amount: number;
  status: InvoiceStatus;
  issuedDate: string;
  paidDate?: string;
  description: string;
}

export interface BundlePlan {
  id: string;
  name: string;
  credits: number;
  price: number;
  features: string[];
  isPopular?: boolean;
}

export interface BundlePurchase {
  id: string;
  organizationId: string;
  planId: string;
  creditsTotal: number;
  creditsUsed: number;
  purchasedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
}
