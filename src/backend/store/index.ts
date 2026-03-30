import { create } from 'zustand';
import type { Member, Trainer, ClassSession, GymPackage, Attendance, Payment, AuditLogEntry, Role } from '@/backend/types';
import {
  memberRepo, trainerRepo, classRepo, packageRepo,
  attendanceRepo, paymentRepo, auditLogRepo
} from '@/backend/repositories';

interface AppState {
  currentRole: Role;
  currentBranchId: string;
  currentTrainerId: string | null; // for trainer role
  setRole: (role: Role) => void;
  setBranch: (branchId: string) => void;
  setCurrentTrainer: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentRole: 'founder',
  currentBranchId: 'branch_01',
  currentTrainerId: 'tr_0001',
  setRole: (role) => set({ currentRole: role }),
  setBranch: (branchId) => set({ currentBranchId: branchId }),
  setCurrentTrainer: (id) => set({ currentTrainerId: id }),
}));

interface MemberStore {
  members: Member[];
  getAll: () => Member[];
  getById: (id: string) => Member | undefined;
  update: (id: string, updates: Partial<Member>) => void;
}

export const useMemberStore = create<MemberStore>((set, get) => ({
  members: memberRepo.getAll(),
  getAll: () => get().members,
  getById: (id) => get().members.find(m => m.id === id),
  update: (id, updates) => {
    memberRepo.update(id, updates);
    set({ members: [...memberRepo.getAll()] });
  },
}));

interface TrainerStore {
  trainers: Trainer[];
  getAll: () => Trainer[];
  getById: (id: string) => Trainer | undefined;
}

export const useTrainerStore = create<TrainerStore>((_, get) => ({
  trainers: trainerRepo.getAll(),
  getAll: () => get().trainers,
  getById: (id) => get().trainers.find(t => t.id === id),
}));

interface ClassStore {
  classes: ClassSession[];
  getAll: () => ClassSession[];
}

export const useClassStore = create<ClassStore>((_, get) => ({
  classes: classRepo.getAll(),
  getAll: () => get().classes,
}));

interface PackageStore {
  packages: GymPackage[];
  getAll: () => GymPackage[];
  getById: (id: string) => GymPackage | undefined;
}

export const usePackageStore = create<PackageStore>((_, get) => ({
  packages: packageRepo.getAll(),
  getAll: () => get().packages,
  getById: (id) => get().packages.find(p => p.id === id),
}));

interface RevenueStore {
  payments: Payment[];
  attendance: Attendance[];
  getPayments: () => Payment[];
  getAttendance: () => Attendance[];
  addPayment: (p: Payment) => void;
  addAttendance: (a: Attendance) => void;
}

export const useRevenueStore = create<RevenueStore>((set, get) => ({
  payments: paymentRepo.getAll(),
  attendance: attendanceRepo.getAll(),
  getPayments: () => get().payments,
  getAttendance: () => get().attendance,
  addPayment: (p) => {
    paymentRepo.create(p);
    set({ payments: [...paymentRepo.getAll()] });
  },
  addAttendance: (a) => {
    attendanceRepo.create(a);
    set({ attendance: [...attendanceRepo.getAll()] });
  },
}));

interface AuditStore {
  entries: AuditLogEntry[];
  addEntry: (entry: AuditLogEntry) => void;
}

export const useAuditStore = create<AuditStore>((set, get) => ({
  entries: auditLogRepo.getAll(),
  addEntry: (entry) => {
    auditLogRepo.create(entry);
    set({ entries: [...auditLogRepo.getAll()] });
  },
}));
