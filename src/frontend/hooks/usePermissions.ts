import { useUserRole } from '@/frontend/hooks/useSupabaseData';

export function usePermissions() {
  const { data } = useUserRole();
  const currentRole = data?.role || 'manager';
  const currentTrainerId = data?.linkedTrainerId || null;

  return {
    role: currentRole,
    canViewSalary: currentRole === 'founder',
    canViewCommission: currentRole === 'founder',
    canViewAllMembers: currentRole !== 'trainer',
    canViewAllTrainers: currentRole !== 'trainer',
    canViewRevenue: currentRole !== 'trainer',
    canViewAuditLog: currentRole === 'founder' || currentRole === 'manager',
    canEditData: currentRole === 'founder' || currentRole === 'manager',
    canViewCashFlow: currentRole === 'founder',
    canViewGrowthSim: currentRole === 'founder',
    canViewUpsell: currentRole === 'founder' || currentRole === 'manager',

    filterMembersByRole: <T extends { trainerId: string | null }>(items: T[]): T[] => {
      if (currentRole === 'trainer' && currentTrainerId) {
        return items.filter(i => i.trainerId === currentTrainerId);
      }
      return items;
    },

    filterClassesByRole: <T extends { trainerId: string }>(items: T[]): T[] => {
      if (currentRole === 'trainer' && currentTrainerId) {
        return items.filter(i => i.trainerId === currentTrainerId);
      }
      return items;
    },
  };
}
