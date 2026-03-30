// Repository pattern — wraps mock arrays, easily swappable for API calls

import {
  members as mockMembers, trainers as mockTrainers, classes as mockClasses,
  packages as mockPackages, attendance as mockAttendance, payments as mockPayments,
  transformations as mockTransformations, auditLog as mockAuditLog,
  branches as mockBranches, monthlySummaries, dailySummaries
} from '@/backend/mock/data';
import type {
  Member, Trainer, ClassSession, GymPackage, Attendance, Payment,
  TransformationRecord, AuditLogEntry, Branch, MonthlySummary, DailySummary
} from '@/backend/types';

interface Repository<T extends { id: string }> {
  getAll: () => T[];
  getById: (id: string) => T | undefined;
  create: (item: T) => T;
  update: (id: string, updates: Partial<T>) => T | undefined;
  delete: (id: string) => boolean;
}

function createRepository<T extends { id: string }>(data: T[]): Repository<T> {
  const store = [...data];
  return {
    getAll: () => store,
    getById: (id) => store.find(item => item.id === id),
    create: (item) => { store.push(item); return item; },
    update: (id, updates) => {
      const idx = store.findIndex(i => i.id === id);
      if (idx === -1) return undefined;
      store[idx] = { ...store[idx], ...updates };
      return store[idx];
    },
    delete: (id) => {
      const idx = store.findIndex(i => i.id === id);
      if (idx === -1) return false;
      store.splice(idx, 1);
      return true;
    },
  };
}

export const memberRepo = createRepository<Member>(mockMembers);
export const trainerRepo = createRepository<Trainer>(mockTrainers);
export const classRepo = createRepository<ClassSession>(mockClasses);
export const packageRepo = createRepository<GymPackage>(mockPackages);
export const attendanceRepo = createRepository<Attendance>(mockAttendance);
export const paymentRepo = createRepository<Payment>(mockPayments);
export const transformationRepo = createRepository<TransformationRecord>(mockTransformations);
export const auditLogRepo = createRepository<AuditLogEntry>(mockAuditLog);
export const branchRepo = createRepository<Branch>(mockBranches);

// Read-only summary repos
export const getMonthlySummaries = () => monthlySummaries;
export const getDailySummaries = () => dailySummaries;
