import type { Member, Trainer, ClassSession, GymPackage, Attendance, Payment, SmartInsight, IndustryBenchmark } from '@/backend/types';

const today = new Date('2025-02-28');
const daysBetween = (a: string, b: Date) => Math.floor((b.getTime() - new Date(a).getTime()) / 86400000);

// === Industry Benchmarks (Indian gym averages) ===
export const INDUSTRY_BENCHMARKS: IndustryBenchmark = {
  retentionRate: 68,
  classUtilization: 62,
  ptRevenuePerTrainer: 85000,
  revenuePerSqFt: 450,
  avgMemberLTV: 18000,
};

// === Retention Risk (weighted 0–100) ===
export function calculateRetentionRisk(member: Member, payments: Payment[], attendance: Attendance[]): number {
  let score = 0;
  const daysSinceVisit = daysBetween(member.lastVisit, today);

  // Visit recency (max 25)
  if (daysSinceVisit >= 14) score += 25;
  else if (daysSinceVisit >= 7) score += 15;
  else if (daysSinceVisit >= 4) score += 5;

  // Payment status (max 20)
  const recentPayment = payments.filter(p => p.memberId === member.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  if (recentPayment?.status === 'overdue') score += 20;
  else if (recentPayment?.status === 'partial') score += 10;

  // Attendance trend (max 15)
  const last30 = attendance.filter(a => a.memberId === member.id && daysBetween(a.date, today) <= 30).length;
  const prev30 = attendance.filter(a => a.memberId === member.id && daysBetween(a.date, today) > 30 && daysBetween(a.date, today) <= 60).length;
  if (prev30 > 0 && last30 / prev30 < 0.5) score += 15;
  else if (prev30 > 0 && last30 / prev30 < 0.75) score += 8;

  // Engagement streak (max 10)
  if (member.engagementStreak === 0) score += 10;
  else if (member.engagementStreak < 5) score += 5;

  // PT interaction (max 10)
  if (member.ptInteractionCount === 0) score += 5;

  // Satisfaction (max 10)
  if (member.satisfactionRating < 2.5) score += 10;
  else if (member.satisfactionRating < 3.5) score += 5;

  // Class variety (max 5)
  if (member.classVarietyIndex < 0.2) score += 5;

  // Renewal proximity (max 5)
  const daysToRenewal = daysBetween(today.toISOString().split('T')[0], new Date(member.renewalDate));
  if (daysToRenewal < 0) score += 5; // past renewal
  else if (daysToRenewal < 7) score += 3;

  return Math.min(100, score);
}

// === Monthly Revenue ===
export function calculateMonthlyRevenue(payments: Payment[]): { month: string; total: number; membership: number; pt: number }[] {
  const map: Record<string, { total: number; membership: number; pt: number }> = {};
  for (const p of payments) {
    if (p.isRefund) continue;
    const month = p.date.slice(0, 7);
    if (!map[month]) map[month] = { total: 0, membership: 0, pt: 0 };
    map[month].total += p.amount;
    if (p.type === 'membership') map[month].membership += p.amount;
    if (p.type === 'pt') map[month].pt += p.amount;
  }
  return Object.entries(map).map(([month, data]) => ({ month, ...data })).sort((a, b) => a.month.localeCompare(b.month));
}

// === Trainer Revenue & Profitability ===
export function calculateTrainerRevenue(trainers: Trainer[], members: Member[], payments: Payment[]) {
  return trainers.map(t => {
    const trainerMembers = members.filter(m => m.trainerId === t.id);
    const memberIds = new Set(trainerMembers.map(m => m.id));
    const revenue = payments.filter(p => memberIds.has(p.memberId) && !p.isRefund).reduce((s, p) => s + p.amount, 0);
    const cost = t.salary + revenue * t.commissionRate;
    return {
      trainerId: t.id,
      name: t.name,
      revenue,
      salary: t.salary,
      commission: revenue * t.commissionRate,
      cost,
      profit: revenue - cost,
      memberCount: trainerMembers.length,
      retentionRate: trainerMembers.length > 0
        ? Math.round((trainerMembers.filter(m => m.status === 'active').length / trainerMembers.length) * 100)
        : 0,
    };
  }).sort((a, b) => b.profit - a.profit);
}

// === Class Utilization ===
export function calculateUtilization(classes: ClassSession[], attendance: Attendance[]) {
  return classes.map(cls => {
    const classAtt = attendance.filter(a => a.classId === cls.id);
    const sessionCount = Math.max(1, Math.floor(90 / 7)); // ~13 weeks of data
    const avgAttendance = classAtt.length / sessionCount;
    const utilization = (avgAttendance / cls.capacity) * 100;
    return {
      classId: cls.id,
      name: cls.name,
      capacity: cls.capacity,
      avgAttendance: +avgAttendance.toFixed(1),
      utilization: +utilization.toFixed(1),
      revenuePerHour: +(avgAttendance * cls.pricePerSession).toFixed(0),
      dayOfWeek: cls.dayOfWeek,
      startTime: cls.startTime,
      status: utilization > 90 ? 'overbooked' as const : utilization < 50 ? 'underperforming' as const : 'optimal' as const,
    };
  });
}

// === Package Profitability ===
export function calculatePackageProfitability(packages: GymPackage[], members: Member[], payments: Payment[]) {
  return packages.map(pkg => {
    const pkgMembers = members.filter(m => m.packageId === pkg.id);
    const activeCount = pkgMembers.filter(m => m.status === 'active').length;
    const retention = pkgMembers.length > 0 ? Math.round((activeCount / pkgMembers.length) * 100) : 0;
    const totalRev = payments.filter(p => p.packageId === pkg.id && !p.isRefund).reduce((s, p) => s + p.amount, 0);
    const trainerCost = totalRev * (pkg.trainerCostAllocation / 100);
    const margin = totalRev > 0 ? ((totalRev - trainerCost) / totalRev) * 100 : 0;

    return {
      packageId: pkg.id,
      name: pkg.name,
      price: pkg.price,
      category: pkg.category,
      memberCount: pkgMembers.length,
      retentionRate: retention,
      totalRevenue: totalRev,
      trainerCost: +trainerCost.toFixed(0),
      netMargin: +margin.toFixed(1),
      durationMonths: pkg.durationMonths,
    };
  });
}

// === Revenue per Sq Ft ===
export function calculateRevenuePerSqFt(payments: Payment[], areaSqFt: number): number {
  const total = payments.filter(p => !p.isRefund).reduce((s, p) => s + p.amount, 0);
  return +(total / Math.max(1, areaSqFt)).toFixed(2);
}

// === Member LTV ===
export function calculateMemberLTV(member: Member, payments: Payment[]): number {
  const memberPayments = payments.filter(p => p.memberId === member.id && !p.isRefund);
  const totalRev = memberPayments.reduce((s, p) => s + p.amount, 0);
  const monthsActive = Math.max(1, daysBetween(member.joinDate, today) / 30);
  const avgMonthlyRev = totalRev / monthsActive;
  const projectedMonths = 12; // project 1 year
  return +(avgMonthlyRev * projectedMonths).toFixed(0);
}

// === High Risk Members ===
export function calculateHighRiskMembers(members: Member[], payments: Payment[], attendance: Attendance[]) {
  return members
    .map(m => ({ member: m, risk: calculateRetentionRisk(m, payments, attendance) }))
    .filter(r => r.risk > 60)
    .sort((a, b) => b.risk - a.risk);
}

// === Upsell Candidates ===
export function calculateUpsellCandidates(members: Member[], packages: GymPackage[], attendance: Attendance[]) {
  return members.filter(m => {
    const pkg = packages.find(p => p.id === m.packageId);
    if (!pkg || pkg.includesPT) return false;
    const att30 = attendance.filter(a => a.memberId === m.id && daysBetween(a.date, today) <= 30).length;
    return att30 >= 12 && m.status === 'active'; // high attendance, no PT
  });
}

// === Cash Flow ===
export function calculateCashFlow(payments: Payment[]) {
  const now30 = payments.filter(p => daysBetween(p.date, today) <= 30);
  const overdue = now30.filter(p => p.status === 'overdue');
  const refunds = now30.filter(p => p.isRefund);
  const total = now30.filter(p => !p.isRefund).reduce((s, p) => s + p.amount, 0);
  const overdueAmount = overdue.reduce((s, p) => s + p.amount, 0);

  return {
    expectedCollections: total,
    overduePercent: total > 0 ? +((overdueAmount / total) * 100).toFixed(1) : 0,
    refundTotal: refunds.reduce((s, p) => s + Math.abs(p.amount), 0),
    overdueCount: overdue.length,
    emiCount: now30.filter(p => p.paymentMode === 'emi').length,
  };
}

// === Cohort Retention ===
export function calculateCohortRetention(members: Member[]) {
  const cohorts: Record<string, { total: number; active: number }> = {};
  for (const m of members) {
    const cohort = m.joinDate.slice(0, 7);
    if (!cohorts[cohort]) cohorts[cohort] = { total: 0, active: 0 };
    cohorts[cohort].total++;
    if (m.status === 'active') cohorts[cohort].active++;
  }
  return Object.entries(cohorts)
    .map(([month, d]) => ({ month, total: d.total, active: d.active, retention: +((d.active / d.total) * 100).toFixed(1) }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

// === Growth Simulator ===
export function simulateGrowth(
  currentRevenue: number,
  currentMembers: number,
  retentionDelta: number,
  ptAdoptionDelta: number,
  utilizationDelta: number,
  avgRevenuePerMember: number
) {
  const retainedMembers = currentMembers * (retentionDelta / 100);
  const retentionImpact = retainedMembers * avgRevenuePerMember * 12;
  const ptImpact = currentMembers * (ptAdoptionDelta / 100) * 3000 * 12; // ₹3000 avg PT/month
  const utilImpact = currentRevenue * (utilizationDelta / 100) * 0.4 * 12; // 40% class contribution
  return {
    retentionImpact: +retentionImpact.toFixed(0),
    ptImpact: +ptImpact.toFixed(0),
    utilizationImpact: +utilImpact.toFixed(0),
    totalAnnualImpact: +(retentionImpact + ptImpact + utilImpact).toFixed(0),
  };
}

// === Smart Insights ===
export function generateSmartInsights(
  members: Member[], trainers: Trainer[], payments: Payment[],
  attendance: Attendance[], packages: GymPackage[], classes: ClassSession[]
): SmartInsight[] {
  const insights: SmartInsight[] = [];
  const highRisk = calculateHighRiskMembers(members, payments, attendance);
  const revenueAtRisk = highRisk.reduce((s, r) => s + r.member.totalRevenue, 0);

  if (highRisk.length > 0) {
    insights.push({
      id: 'hr_1', type: 'risk', severity: highRisk.length > 15 ? 'critical' : 'warning',
      message: `${highRisk.length} members at high retention risk — ₹${(revenueAtRisk / 100000).toFixed(1)}L revenue at risk`,
    });
  }

  const trainerRev = calculateTrainerRevenue(trainers, members, payments);
  const avgRev = trainerRev.reduce((s, t) => s + t.revenue, 0) / Math.max(1, trainerRev.length);
  const topTrainer = trainerRev[0];
  if (topTrainer && topTrainer.revenue > avgRev * 1.2) {
    const pctAbove = Math.round(((topTrainer.revenue - avgRev) / avgRev) * 100);
    insights.push({
      id: 'tr_1', type: 'performance', severity: 'positive',
      message: `Trainer ${topTrainer.name} generating ${pctAbove}% above avg PT revenue`,
    });
  }

  const util = calculateUtilization(classes, attendance);
  const underperforming = util.filter(u => u.status === 'underperforming');
  if (underperforming.length > 0) {
    const worst = underperforming.sort((a, b) => a.utilization - b.utilization)[0];
    insights.push({
      id: 'cl_1', type: 'opportunity', severity: 'warning',
      message: `${worst.name} at ${worst.utilization}% capacity — optimize scheduling or marketing`,
    });
  }

  const pkgProfit = calculatePackageProfitability(packages, members, payments);
  const premRet = pkgProfit.filter(p => p.category === 'premium' || p.category === 'elite');
  const basicRet = pkgProfit.filter(p => p.category === 'basic');
  if (premRet.length > 0 && basicRet.length > 0) {
    const premAvg = premRet.reduce((s, p) => s + p.retentionRate, 0) / premRet.length;
    const basicAvg = basicRet.reduce((s, p) => s + p.retentionRate, 0) / basicRet.length;
    if (premAvg > basicAvg) {
      insights.push({
        id: 'pkg_1', type: 'opportunity', severity: 'info',
        message: `Premium retention ${Math.round(premAvg)}% vs Basic ${Math.round(basicAvg)}% — upsell opportunity`,
      });
    }
  }

  const upsell = calculateUpsellCandidates(members, packages, attendance);
  if (upsell.length > 10) {
    const opportunity = upsell.length * 3000 * 3; // 3 months projected
    insights.push({
      id: 'up_1', type: 'opportunity', severity: 'info',
      message: `${upsell.length} members eligible for PT upsell — ₹${(opportunity / 100000).toFixed(1)}L opportunity`,
    });
  }

  // Benchmark comparisons
  const activeMembers = members.filter(m => m.status === 'active').length;
  const retRate = Math.round((activeMembers / Math.max(1, members.length)) * 100);
  if (retRate < INDUSTRY_BENCHMARKS.retentionRate) {
    insights.push({
      id: 'bm_1', type: 'benchmark', severity: 'warning',
      message: `Retention ${retRate}% is below industry avg ${INDUSTRY_BENCHMARKS.retentionRate}% — below top quartile`,
    });
  }

  return insights;
}
