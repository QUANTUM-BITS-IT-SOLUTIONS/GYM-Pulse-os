import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { withRetry } from '@/lib/fetchWithRetry';
import type { Member, Trainer, ClassSession, GymPackage, Attendance, Payment, AuditLogEntry } from '@/backend/types';

// Helper to map DB row to app type
function toMember(row: any): Member {
  return {
    id: row.id, branchId: row.branch_id, name: row.name, email: row.email, phone: row.phone,
    packageId: row.package_id, trainerId: row.trainer_id, joinDate: row.join_date,
    renewalDate: row.renewal_date, status: row.status, lastVisit: row.last_visit,
    engagementStreak: row.engagement_streak, satisfactionRating: Number(row.satisfaction_rating),
    ptInteractionCount: row.pt_interaction_count, classVarietyIndex: Number(row.class_variety_index),
    totalRevenue: Number(row.total_revenue), avatarUrl: row.avatar_url,
  };
}

function toTrainer(row: any): Trainer {
  return {
    id: row.id, branchId: row.branch_id, name: row.name, specialization: row.specialization,
    joinDate: row.join_date, salary: Number(row.salary), commissionRate: Number(row.commission_rate),
    phone: row.phone, email: row.email, avatarUrl: row.avatar_url,
  };
}

function toClass(row: any): ClassSession {
  return {
    id: row.id, branchId: row.branch_id, name: row.name, trainerId: row.trainer_id,
    dayOfWeek: row.day_of_week, startTime: row.start_time?.slice(0, 5) || row.start_time,
    endTime: row.end_time?.slice(0, 5) || row.end_time, capacity: row.capacity,
    pricePerSession: Number(row.price_per_session), category: row.category,
  };
}

function toPackage(row: any): GymPackage {
  return {
    id: row.id, branchId: row.branch_id, name: row.name, price: Number(row.price),
    durationMonths: row.duration_months, includesPT: row.includes_pt,
    ptSessionsPerMonth: row.pt_sessions_per_month, category: row.category,
    trainerCostAllocation: Number(row.trainer_cost_allocation),
  };
}

function toAttendance(row: any): Attendance {
  return {
    id: row.id, branchId: row.branch_id, memberId: row.member_id, classId: row.class_id,
    trainerId: row.trainer_id, date: row.date,
    checkIn: row.check_in?.slice(0, 5) || row.check_in,
    checkOut: row.check_out?.slice(0, 5) || row.check_out,
    type: row.type,
  };
}

function toPayment(row: any): Payment {
  return {
    id: row.id, branchId: row.branch_id, memberId: row.member_id, amount: Number(row.amount),
    date: row.date, packageId: row.package_id, type: row.type,
    paymentMode: row.payment_mode, status: row.status, isRefund: row.is_refund, notes: row.notes,
  };
}

function toAuditEntry(row: any): AuditLogEntry {
  return {
    id: row.id, branchId: row.branch_id, timestamp: row.timestamp, userId: row.user_id,
    action: row.action, entityType: row.entity_type, entityId: row.entity_id,
    details: row.details, oldValue: row.old_value, newValue: row.new_value,
  };
}

const STALE_TIME = 5 * 60 * 1000; // 5 min cache
const RETRY_OPTS = { retry: 2, retryDelay: (attempt: number) => Math.min(1000 * 2 ** attempt, 5000) };

async function retryFetch<T>(fn: () => Promise<T>): Promise<T> {
  return withRetry(fn, 2, 800);
}

export function useMembers() {
  return useQuery({ queryKey: ['members'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('members').select('*');
    if (error) throw error;
    return (data || []).map(toMember);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function useTrainers() {
  return useQuery({ queryKey: ['trainers'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('trainers').select('*');
    if (error) throw error;
    return (data || []).map(toTrainer);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function useClasses() {
  return useQuery({ queryKey: ['classes'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('class_sessions').select('*');
    if (error) throw error;
    return (data || []).map(toClass);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function usePackages() {
  return useQuery({ queryKey: ['packages'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('gym_packages').select('*');
    if (error) throw error;
    return (data || []).map(toPackage);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function useAttendance() {
  return useQuery({ queryKey: ['attendance'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('attendance').select('*');
    if (error) throw error;
    return (data || []).map(toAttendance);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function usePayments() {
  return useQuery({ queryKey: ['payments'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('payments').select('*');
    if (error) throw error;
    return (data || []).map(toPayment);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function useAuditEntries() {
  return useQuery({ queryKey: ['audit_log'], queryFn: () => retryFetch(async () => {
    const { data, error } = await supabase.from('audit_log').select('*');
    if (error) throw error;
    return (data || []).map(toAuditEntry);
  }), staleTime: STALE_TIME, ...RETRY_OPTS });
}

export function useUserRole() {
  return useQuery({
    queryKey: ['user_role'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { role: 'manager' as const, linkedTrainerId: null };
      const { data } = await supabase.from('user_roles').select('role, linked_trainer_id').eq('user_id', user.id).single();
      return {
        role: (data?.role || 'manager') as 'founder' | 'manager' | 'trainer',
        linkedTrainerId: data?.linked_trainer_id as string | null,
      };
    },
  });
}

export function useAddAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (att: { memberId: string; date: string; type: 'gym' | 'class' | 'pt'; checkIn: string; checkOut: string; classId?: string; trainerId?: string }) => {
      const { error } = await supabase.from('attendance').insert({
        id: `att_${Date.now()}`, branch_id: 'branch_01', member_id: att.memberId,
        class_id: att.classId || null, trainer_id: att.trainerId || null,
        date: att.date, check_in: att.checkIn, check_out: att.checkOut, type: att.type,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] }),
  });
}

export function useAddPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pay: { memberId: string; amount: number; paymentMode: 'cash' | 'online' | 'emi'; }) => {
      const { error } = await supabase.from('payments').insert({
        id: `pay_${Date.now()}`, branch_id: 'branch_01', member_id: pay.memberId,
        amount: pay.amount, date: new Date().toISOString().split('T')[0], package_id: null,
        type: 'membership', payment_mode: pay.paymentMode, status: 'paid', is_refund: false,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payments'] }),
  });
}

export function useAddAuditEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entry: { action: string; entityType: string; entityId: string; details: string }) => {
      const { error } = await supabase.from('audit_log').insert({
        id: `log_${Date.now()}`, branch_id: 'branch_01', user_id: 'system',
        action: entry.action, entity_type: entry.entityType,
        entity_id: entry.entityId, details: entry.details,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['audit_log'] }),
  });
}

export function useAddMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: { name: string; email: string; phone: string; packageId: string; trainerId: string | null; status: 'active' | 'inactive' | 'frozen'; joinDate: string; renewalDate: string }) => {
      const { error } = await supabase.from('members').insert({
        id: `mem_${Date.now()}`, branch_id: 'branch_01', name: m.name,
        email: m.email, phone: m.phone, package_id: m.packageId || null,
        trainer_id: m.trainerId, status: m.status, join_date: m.joinDate,
        renewal_date: m.renewalDate,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members'] }),
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: { id: string; name: string; email: string; phone: string; packageId: string; trainerId: string | null; status: 'active' | 'inactive' | 'frozen'; joinDate: string; renewalDate: string }) => {
      const { error } = await supabase.from('members').update({
        name: m.name, email: m.email, phone: m.phone,
        package_id: m.packageId || null, trainer_id: m.trainerId,
        status: m.status, join_date: m.joinDate, renewal_date: m.renewalDate,
      }).eq('id', m.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members'] }),
  });
}
