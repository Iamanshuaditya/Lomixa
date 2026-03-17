import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Organization, DoctorProfile, RepProfile, Product, Booking, AvailabilitySlot, Invoice, BundlePlan, BundlePurchase, Notification, Meeting, MeetingAnalytics } from '@/types';
import { seedUsers, seedOrganizations, seedDoctorProfiles, seedRepProfiles, seedProducts, seedBookings, seedAvailabilitySlots, seedInvoices, seedBundlePlans, seedBundlePurchases, seedNotifications, seedMeetings, seedMeetingAnalytics } from '@/data/seed';
import { generateId } from '@/lib/utils';

// Force refresh seed data when version changes
const SEED_VERSION = 'v3-aryan';
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('lomixa-seed-version');
  if (stored !== SEED_VERSION) {
    localStorage.removeItem('lomixa-store');
    localStorage.setItem('lomixa-seed-version', SEED_VERSION);
  }
}

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;

  // Data
  users: User[];
  organizations: Organization[];
  doctorProfiles: DoctorProfile[];
  repProfiles: RepProfile[];
  products: Product[];
  bookings: Booking[];
  availabilitySlots: AvailabilitySlot[];
  invoices: Invoice[];
  bundlePlans: BundlePlan[];
  bundlePurchases: BundlePurchase[];
  notifications: Notification[];
  meetings: Meeting[];
  meetingAnalytics: MeetingAnalytics[];

  // UI
  sidebarOpen: boolean;
  theme: 'light' | 'dark';

  // Actions
  login: (email: string, password: string) => User | null;
  logout: () => void;
  switchUser: (userId: string) => void;
  registerUser: (user: User) => void;

  addBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>) => Booking;
  updateBooking: (id: string, updates: Partial<Booking>) => void;

  addAvailabilitySlot: (slot: Omit<AvailabilitySlot, 'id'>) => void;
  removeAvailabilitySlot: (id: string) => void;
  updateAvailabilitySlot: (id: string, updates: Partial<AvailabilitySlot>) => void;

  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;

  addNotification: (notification: Omit<Notification, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  addMeeting: (meeting: Omit<Meeting, 'id'>) => Meeting;
  updateMeeting: (id: string, updates: Partial<Meeting>) => void;
  addMeetingAnalytics: (analytics: Omit<MeetingAnalytics, 'id'>) => void;

  addOrganization: (org: Omit<Organization, 'id'>) => Organization;
  addDoctorProfile: (profile: Omit<DoctorProfile, 'id'>) => void;
  addRepProfile: (profile: Omit<RepProfile, 'id'>) => void;

  purchaseBundle: (purchase: Omit<BundlePurchase, 'id'>) => void;

  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;

  resetData: () => void;

  // Helpers
  getUserById: (id: string) => User | undefined;
  getDoctorProfile: (userId: string) => DoctorProfile | undefined;
  getRepProfile: (userId: string) => RepProfile | undefined;
  getOrganization: (id: string) => Organization | undefined;
  getBookingsForUser: (userId: string, role: string) => Booking[];
  getNotificationsForUser: (userId: string) => Notification[];
  getMeetingForBooking: (bookingId: string) => Meeting | undefined;
  getAnalyticsForMeeting: (meetingId: string) => MeetingAnalytics | undefined;
}

const getInitialState = () => ({
  currentUser: null,
  isAuthenticated: false,
  users: [...seedUsers],
  organizations: [...seedOrganizations],
  doctorProfiles: [...seedDoctorProfiles],
  repProfiles: [...seedRepProfiles],
  products: [...seedProducts],
  bookings: [...seedBookings],
  availabilitySlots: [...seedAvailabilitySlots],
  invoices: [...seedInvoices],
  bundlePlans: [...seedBundlePlans],
  bundlePurchases: [...seedBundlePurchases],
  notifications: [...seedNotifications],
  meetings: [...seedMeetings],
  meetingAnalytics: [...seedMeetingAnalytics],
  sidebarOpen: true,
  theme: 'light' as const,
});

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...getInitialState(),

      login: (email, password) => {
        const user = get().users.find(u => u.email === email && u.password === password);
        if (user) {
          set({ currentUser: user, isAuthenticated: true });
          return user;
        }
        return null;
      },

      logout: () => set({ currentUser: null, isAuthenticated: false }),

      switchUser: (userId) => {
        const user = get().users.find(u => u.id === userId);
        if (user) set({ currentUser: user, isAuthenticated: true });
      },

      registerUser: (user) => set(state => ({ users: [...state.users, user] })),

      addBooking: (bookingData) => {
        const now = new Date().toISOString().split('T')[0];
        const booking: Booking = { ...bookingData, id: `book-${generateId()}`, createdAt: now, updatedAt: now };
        set(state => ({ bookings: [...state.bookings, booking] }));
        return booking;
      },

      updateBooking: (id, updates) => set(state => ({
        bookings: state.bookings.map(b => b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : b)
      })),

      addAvailabilitySlot: (slot) => set(state => ({
        availabilitySlots: [...state.availabilitySlots, { ...slot, id: `slot-${generateId()}` }]
      })),

      removeAvailabilitySlot: (id) => set(state => ({
        availabilitySlots: state.availabilitySlots.filter(s => s.id !== id)
      })),

      updateAvailabilitySlot: (id, updates) => set(state => ({
        availabilitySlots: state.availabilitySlots.map(s => s.id === id ? { ...s, ...updates } : s)
      })),

      addProduct: (product) => set(state => ({
        products: [...state.products, { ...product, id: `prod-${generateId()}` }]
      })),

      updateProduct: (id, updates) => set(state => ({
        products: state.products.map(p => p.id === id ? { ...p, ...updates } : p)
      })),

      addNotification: (notification) => set(state => ({
        notifications: [{ ...notification, id: `notif-${generateId()}` }, ...state.notifications]
      })),

      markNotificationRead: (id) => set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n)
      })),

      markAllNotificationsRead: () => set(state => ({
        notifications: state.notifications.map(n => n.userId === state.currentUser?.id ? { ...n, isRead: true } : n)
      })),

      addMeeting: (meetingData) => {
        const meeting: Meeting = { ...meetingData, id: `meet-${generateId()}` };
        meeting.meetingLink = `${window.location.origin}/app/calls/${meeting.id}`;
        set(state => ({ meetings: [...state.meetings, meeting] }));
        return meeting;
      },

      updateMeeting: (id, updates) => set(state => ({
        meetings: state.meetings.map(m => m.id === id ? { ...m, ...updates } : m)
      })),

      addMeetingAnalytics: (analytics) => set(state => ({
        meetingAnalytics: [...state.meetingAnalytics, { ...analytics, id: `ma-${generateId()}` }]
      })),

      addOrganization: (orgData) => {
        const org: Organization = { ...orgData, id: `org-${generateId()}` };
        set(state => ({ organizations: [...state.organizations, org] }));
        return org;
      },

      addDoctorProfile: (profile) => set(state => ({
        doctorProfiles: [...state.doctorProfiles, { ...profile, id: `dp-${generateId()}` }]
      })),

      addRepProfile: (profile) => set(state => ({
        repProfiles: [...state.repProfiles, { ...profile, id: `rp-${generateId()}` }]
      })),

      purchaseBundle: (purchase) => set(state => ({
        bundlePurchases: [...state.bundlePurchases, { ...purchase, id: `bp-${generateId()}` }]
      })),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setTheme: (theme) => set({ theme }),

      resetData: () => set(getInitialState()),

      getUserById: (id) => get().users.find(u => u.id === id),
      getDoctorProfile: (userId) => get().doctorProfiles.find(dp => dp.userId === userId),
      getRepProfile: (userId) => get().repProfiles.find(rp => rp.userId === userId),
      getOrganization: (id) => get().organizations.find(o => o.id === id),

      getBookingsForUser: (userId, role) => {
        const bookings = get().bookings;
        switch (role) {
          case 'doctor': return bookings.filter(b => b.doctorId === userId);
          case 'sales_rep': return bookings.filter(b => b.repId === userId);
          case 'pharma_admin': {
            const user = get().users.find(u => u.id === userId);
            return bookings.filter(b => b.organizationId === user?.organizationId);
          }
          case 'hospital_admin': {
            const user = get().users.find(u => u.id === userId);
            return bookings.filter(b => b.hospitalId === user?.organizationId);
          }
          default: return [];
        }
      },

      getNotificationsForUser: (userId) => get().notifications.filter(n => n.userId === userId),
      getMeetingForBooking: (bookingId) => get().meetings.find(m => m.bookingId === bookingId),
      getAnalyticsForMeeting: (meetingId) => get().meetingAnalytics.find(ma => ma.meetingId === meetingId),
    }),
    {
      name: 'lomixa-store',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        users: state.users,
        organizations: state.organizations,
        doctorProfiles: state.doctorProfiles,
        repProfiles: state.repProfiles,
        products: state.products,
        bookings: state.bookings,
        invoices: state.invoices,
        bundlePurchases: state.bundlePurchases,
        notifications: state.notifications,
        meetings: state.meetings,
        meetingAnalytics: state.meetingAnalytics,
        theme: state.theme,
      }),
    }
  )
);
