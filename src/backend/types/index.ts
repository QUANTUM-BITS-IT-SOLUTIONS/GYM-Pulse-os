// Gym Performance & Revenue Intelligence OS — Type Definitions

export type Role = 'founder' | 'manager' | 'trainer';
export type PaymentMode = 'cash' | 'emi' | 'advance' | 'online';
export type PaymentStatus = 'paid' | 'overdue' | 'partial' | 'refunded';
export type MemberStatus = 'active' | 'inactive' | 'frozen';
export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface Branch {
  id: string;
  name: string;
  address: string;
  areaSqFt: number;
  createdAt: string;
}

export interface Member {
  id: string;
  branchId: string;
  name: string;
  email: string;
  phone: string;
  packageId: string;
  trainerId: string | null;
  joinDate: string;
  renewalDate: string;
  status: MemberStatus;
  lastVisit: string;
  engagementStreak: number;
  satisfactionRating: number; // 1-5
  ptInteractionCount: number;
  classVarietyIndex: number; // 0-1
  totalRevenue: number;
  avatarUrl?: string;
}

export interface Trainer {
  id: string;
  branchId: string;
  name: string;
  specialization: string;
  joinDate: string;
  salary: number;
  commissionRate: number; // 0-1
  phone: string;
  email: string;
  avatarUrl?: string;
}

export interface ClassSession {
  id: string;
  branchId: string;
  name: string;
  trainerId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // HH:mm
  endTime: string;
  capacity: number;
  pricePerSession: number;
  category: string;
}

export interface GymPackage {
  id: string;
  branchId: string;
  name: string;
  price: number;
  durationMonths: number;
  includesPT: boolean;
  ptSessionsPerMonth: number;
  category: 'basic' | 'standard' | 'premium' | 'elite';
  trainerCostAllocation: number; // % of price
}

export interface Attendance {
  id: string;
  branchId: string;
  memberId: string;
  classId: string | null;
  trainerId: string | null;
  date: string;
  checkIn: string;
  checkOut: string | null;
  type: 'gym' | 'class' | 'pt';
}

export interface Payment {
  id: string;
  branchId: string;
  memberId: string;
  amount: number;
  date: string;
  packageId: string | null;
  type: 'membership' | 'pt' | 'class' | 'addon';
  paymentMode: PaymentMode;
  status: PaymentStatus;
  isRefund: boolean;
  notes?: string;
}

export interface TransformationRecord {
  id: string;
  branchId: string;
  memberId: string;
  date: string;
  weight: number;
  bodyFat: number | null;
  muscleMass: number | null;
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  branchId: string;
  timestamp: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  oldValue?: string;
  newValue?: string;
}

export interface DailySummary {
  date: string;
  branchId: string;
  totalAttendance: number;
  revenue: number;
  newMembers: number;
  highRiskCount: number;
}

export interface WeeklySummary {
  weekStart: string;
  branchId: string;
  avgDailyAttendance: number;
  totalRevenue: number;
  retentionRate: number;
  classUtilization: number;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  branchId: string;
  totalRevenue: number;
  membershipRevenue: number;
  ptRevenue: number;
  classRevenue: number;
  activeMembers: number;
  newMembers: number;
  churned: number;
  avgRetentionRisk: number;
  classUtilization: number;
  refunds: number;
}

export interface IndustryBenchmark {
  retentionRate: number;
  classUtilization: number;
  ptRevenuePerTrainer: number;
  revenuePerSqFt: number;
  avgMemberLTV: number;
}

export interface SmartInsight {
  id: string;
  type: 'risk' | 'opportunity' | 'performance' | 'benchmark';
  severity: 'critical' | 'warning' | 'info' | 'positive';
  message: string;
  metric?: number;
  unit?: string;
}
