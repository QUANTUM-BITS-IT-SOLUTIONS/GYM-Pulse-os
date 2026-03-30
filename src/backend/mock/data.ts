import type {
  Branch, Member, Trainer, ClassSession, GymPackage,
  Attendance, Payment, TransformationRecord, AuditLogEntry,
  DailySummary, MonthlySummary, DayOfWeek, PaymentMode, PaymentStatus, MemberStatus
} from '@/backend/types';

// === Helpers ===
const uid = (prefix: string, i: number) => `${prefix}_${String(i).padStart(4, '0')}`;
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randF = (min: number, max: number) => +(Math.random() * (max - min) + min).toFixed(2);
const dateStr = (d: Date) => d.toISOString().split('T')[0];
const today = new Date('2025-02-28');

function daysAgo(n: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return dateStr(d);
}

function monthsAgo(n: number): Date {
  const d = new Date(today);
  d.setMonth(d.getMonth() - n);
  return d;
}

// === Branch ===
export const branches: Branch[] = [{
  id: 'branch_01', name: 'FitCore Andheri', address: 'Andheri West, Mumbai',
  areaSqFt: 4000, createdAt: '2023-01-01'
}];

const BRANCH = 'branch_01';

// === Packages ===
export const packages: GymPackage[] = [
  { id: 'pkg_01', branchId: BRANCH, name: 'Basic Monthly', price: 2000, durationMonths: 1, includesPT: false, ptSessionsPerMonth: 0, category: 'basic', trainerCostAllocation: 0 },
  { id: 'pkg_02', branchId: BRANCH, name: 'Basic Quarterly', price: 5000, durationMonths: 3, includesPT: false, ptSessionsPerMonth: 0, category: 'basic', trainerCostAllocation: 0 },
  { id: 'pkg_03', branchId: BRANCH, name: 'Standard Monthly', price: 4000, durationMonths: 1, includesPT: false, ptSessionsPerMonth: 0, category: 'standard', trainerCostAllocation: 5 },
  { id: 'pkg_04', branchId: BRANCH, name: 'Standard + PT', price: 8000, durationMonths: 1, includesPT: true, ptSessionsPerMonth: 8, category: 'standard', trainerCostAllocation: 30 },
  { id: 'pkg_05', branchId: BRANCH, name: 'Premium Quarterly', price: 15000, durationMonths: 3, includesPT: true, ptSessionsPerMonth: 12, category: 'premium', trainerCostAllocation: 35 },
  { id: 'pkg_06', branchId: BRANCH, name: 'Premium Annual', price: 25000, durationMonths: 12, includesPT: true, ptSessionsPerMonth: 12, category: 'premium', trainerCostAllocation: 35 },
  { id: 'pkg_07', branchId: BRANCH, name: 'Elite Monthly', price: 12000, durationMonths: 1, includesPT: true, ptSessionsPerMonth: 20, category: 'elite', trainerCostAllocation: 40 },
  { id: 'pkg_08', branchId: BRANCH, name: 'Elite Quarterly', price: 20000, durationMonths: 3, includesPT: true, ptSessionsPerMonth: 20, category: 'elite', trainerCostAllocation: 40 },
];

// === Trainers ===
const trainerNames = [
  'Arjun Mehta', 'Priya Sharma', 'Vikram Singh', 'Neha Patel', 'Rahul Desai',
  'Anita Kapoor', 'Suresh Nair', 'Kavita Reddy', 'Deepak Joshi', 'Meera Iyer',
  'Amit Chauhan', 'Pooja Gupta'
];
const specializations = ['Strength', 'HIIT', 'Yoga', 'CrossFit', 'Cardio', 'Zumba', 'Boxing', 'Pilates', 'Functional', 'Calisthenics', 'Powerlifting', 'Rehab'];

export const trainers: Trainer[] = trainerNames.map((name, i) => ({
  id: uid('tr', i + 1),
  branchId: BRANCH,
  name,
  specialization: specializations[i],
  joinDate: daysAgo(rand(180, 900)),
  salary: rand(25000, 55000),
  commissionRate: randF(0.05, 0.15),
  phone: `+91 ${rand(70000, 99999)} ${rand(10000, 99999)}`,
  email: `${name.toLowerCase().replace(' ', '.')}@fitcore.in`,
}));

// === Members ===
const firstNames = ['Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Reyansh','Ayaan','Krishna','Ishaan','Shaurya','Atharva','Advik','Kabir','Rudra','Aarush','Dhruv','Ritvik','Harsh','Pranav','Ananya','Diya','Myra','Sara','Aadhya','Isha','Kiara','Riya','Anika','Navya','Pari','Avni','Mira','Zara','Nisha','Tara','Siya','Pihu','Trisha','Kavya','Rohan','Nikhil','Karan','Varun','Siddharth','Manish','Akash','Rajesh','Sunil','Vikash'];
const lastNames = ['Sharma','Patel','Singh','Kumar','Gupta','Mehta','Reddy','Nair','Iyer','Joshi','Desai','Kapoor','Chauhan','Rao','Mishra','Banerjee','Das','Bose','Pillai','Menon'];

export const members: Member[] = Array.from({ length: 400 }, (_, i) => {
  const fn = pick(firstNames);
  const ln = pick(lastNames);
  const joinDaysAgo = rand(7, 365);
  const joinDate = daysAgo(joinDaysAgo);
  const pkg = pick(packages);
  const isInactive = Math.random() < 0.12;
  const lastVisitDays = isInactive ? rand(15, 60) : rand(0, 14);
  const renewalDays = rand(-10, 90);

  return {
    id: uid('mem', i + 1),
    branchId: BRANCH,
    name: `${fn} ${ln}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@email.com`,
    phone: `+91 ${rand(70000, 99999)} ${rand(10000, 99999)}`,
    packageId: pkg.id,
    trainerId: pkg.includesPT ? pick(trainers).id : (Math.random() < 0.3 ? pick(trainers).id : null),
    joinDate,
    renewalDate: daysAgo(-renewalDays),
    status: (isInactive ? 'inactive' : (Math.random() < 0.05 ? 'frozen' : 'active')) as MemberStatus,
    lastVisit: daysAgo(lastVisitDays),
    engagementStreak: isInactive ? 0 : rand(0, 45),
    satisfactionRating: isInactive ? randF(1, 3) : randF(2.5, 5),
    ptInteractionCount: pkg.includesPT ? rand(2, 30) : rand(0, 3),
    classVarietyIndex: randF(0, 1),
    totalRevenue: pkg.price * rand(1, Math.max(1, Math.floor(joinDaysAgo / 30))),
  };
});

// === Classes ===
const classNames = [
  'Morning Yoga', 'Power HIIT', 'Spin Blast', 'Zumba Groove', 'CrossFit WOD',
  'Boxing Cardio', 'Pilates Core', 'Strength Circuit', 'Functional Fit', 'Flex & Stretch',
  'TRX Suspension', 'Kickboxing', 'Aqua Fit', 'Body Pump', 'Core Blast',
  'Endurance Run', 'Dance Fitness', 'Calisthenics', 'Mobility Flow', 'AMRAP Challenge',
  'Tabata Fire', 'Olympic Lifting', 'Barre Tone', 'Bootcamp', 'Meditation & Recovery'
];
const days: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const timeSlots = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
const categories = ['Yoga', 'HIIT', 'Cardio', 'Strength', 'Flexibility', 'Dance', 'Combat', 'Functional'];

export const classes: ClassSession[] = classNames.map((name, i) => {
  const start = pick(timeSlots);
  const startH = parseInt(start);
  return {
    id: uid('cls', i + 1),
    branchId: BRANCH,
    name,
    trainerId: trainers[i % trainers.length].id,
    dayOfWeek: days[i % 7],
    startTime: start,
    endTime: `${String(startH + 1).padStart(2, '0')}:00`,
    capacity: pick([15, 20, 25, 30, 35]),
    pricePerSession: pick([200, 300, 400, 500]),
    category: pick(categories),
  };
});

// === Attendance (1500+) ===
export const attendance: Attendance[] = [];
let attId = 1;
for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
  const d = new Date(today);
  d.setDate(d.getDate() - dayOffset);
  const dateS = dateStr(d);
  const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] as DayOfWeek;

  // gym visits
  const visitCount = rand(12, 25);
  for (let v = 0; v < visitCount; v++) {
    const member = pick(members);
    const hour = rand(6, 20);
    attendance.push({
      id: uid('att', attId++),
      branchId: BRANCH,
      memberId: member.id,
      classId: null,
      trainerId: member.trainerId,
      date: dateS,
      checkIn: `${String(hour).padStart(2, '0')}:${rand(0, 59).toString().padStart(2, '0')}`,
      checkOut: `${String(hour + rand(1, 2)).padStart(2, '0')}:${rand(0, 59).toString().padStart(2, '0')}`,
      type: member.trainerId && Math.random() < 0.3 ? 'pt' : 'gym',
    });
  }

  // class attendance
  const dayClasses = classes.filter(c => c.dayOfWeek === dayName);
  for (const cls of dayClasses) {
    const attendees = rand(Math.floor(cls.capacity * 0.3), cls.capacity);
    for (let a = 0; a < Math.min(attendees, 8); a++) {
      attendance.push({
        id: uid('att', attId++),
        branchId: BRANCH,
        memberId: pick(members).id,
        classId: cls.id,
        trainerId: cls.trainerId,
        date: dateS,
        checkIn: cls.startTime,
        checkOut: cls.endTime,
        type: 'class',
      });
    }
  }
}

// === Payments (3 months) ===
export const payments: Payment[] = [];
let payId = 1;
const paymentModes: PaymentMode[] = ['cash', 'emi', 'advance', 'online'];
const paymentStatuses: PaymentStatus[] = ['paid', 'paid', 'paid', 'overdue', 'partial'];

for (const member of members) {
  const pkg = packages.find(p => p.id === member.packageId)!;
  const monthsSinceJoin = Math.max(1, Math.floor((today.getTime() - new Date(member.joinDate).getTime()) / (30 * 86400000)));
  const payMonths = Math.min(monthsSinceJoin, 3);

  for (let m = 0; m < payMonths; m++) {
    const d = new Date(today);
    d.setMonth(d.getMonth() - m);
    const isRecent = m === 0;
    payments.push({
      id: uid('pay', payId++),
      branchId: BRANCH,
      memberId: member.id,
      amount: pkg.price,
      date: dateStr(d),
      packageId: pkg.id,
      type: 'membership',
      paymentMode: pick(paymentModes),
      status: isRecent && Math.random() < 0.15 ? pick(['overdue', 'partial']) as PaymentStatus : 'paid',
      isRefund: false,
    });
  }

  // PT payments for PT members
  if (pkg.includesPT && Math.random() < 0.6) {
    payments.push({
      id: uid('pay', payId++),
      branchId: BRANCH,
      memberId: member.id,
      amount: rand(2000, 5000),
      date: daysAgo(rand(0, 30)),
      packageId: null,
      type: 'pt',
      paymentMode: pick(paymentModes),
      status: 'paid',
      isRefund: false,
    });
  }
}

// Some refunds
for (let r = 0; r < 15; r++) {
  payments.push({
    id: uid('pay', payId++),
    branchId: BRANCH,
    memberId: pick(members).id,
    amount: -rand(1000, 5000),
    date: daysAgo(rand(0, 60)),
    packageId: null,
    type: 'membership',
    paymentMode: 'online',
    status: 'refunded',
    isRefund: true,
  });
}

// === Transformation Records ===
export const transformations: TransformationRecord[] = members.slice(0, 80).flatMap((m, i) =>
  [0, 1, 2].map(month => ({
    id: uid('tf', i * 3 + month + 1),
    branchId: BRANCH,
    memberId: m.id,
    date: dateStr(monthsAgo(2 - month)),
    weight: +(rand(55, 95) - month * randF(0, 1.5)).toFixed(1),
    bodyFat: +(rand(15, 35) - month * randF(0, 1)).toFixed(1),
    muscleMass: +(rand(25, 45) + month * randF(0, 0.8)).toFixed(1),
    notes: pick(['Good progress', 'Needs more cardio', 'Excellent consistency', 'Diet improvement needed', 'On track']),
  }))
);

// === Audit Log ===
export const auditLog: AuditLogEntry[] = Array.from({ length: 50 }, (_, i) => ({
  id: uid('log', i + 1),
  branchId: BRANCH,
  timestamp: new Date(today.getTime() - rand(0, 90) * 86400000).toISOString(),
  userId: 'founder_01',
  action: pick(['package_change', 'payment_update', 'trainer_assign', 'retention_flag', 'attendance_edit']),
  entityType: pick(['member', 'payment', 'trainer', 'class']),
  entityId: pick(members.slice(0, 20)).id,
  details: pick([
    'Package upgraded to Premium', 'Payment marked as received', 'Trainer reassigned',
    'Flagged as high retention risk', 'Manual attendance correction', 'EMI plan activated',
    'Refund processed', 'Satisfaction survey updated'
  ]),
}));

// === Precomputed Summaries ===
export const monthlySummaries: MonthlySummary[] = [0, 1, 2].map(m => {
  const monthDate = monthsAgo(m);
  const monthStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
  const monthPayments = payments.filter(p => p.date.startsWith(monthStr) && !p.isRefund);
  const membershipRev = monthPayments.filter(p => p.type === 'membership').reduce((s, p) => s + p.amount, 0);
  const ptRev = monthPayments.filter(p => p.type === 'pt').reduce((s, p) => s + p.amount, 0);
  const classRev = monthPayments.filter(p => p.type === 'class').reduce((s, p) => s + p.amount, 0);
  const refunds = payments.filter(p => p.date.startsWith(monthStr) && p.isRefund).reduce((s, p) => s + Math.abs(p.amount), 0);

  return {
    month: monthStr,
    branchId: BRANCH,
    totalRevenue: membershipRev + ptRev + classRev,
    membershipRevenue: membershipRev,
    ptRevenue: ptRev,
    classRevenue: classRev,
    activeMembers: rand(280, 350),
    newMembers: rand(15, 40),
    churned: rand(5, 20),
    avgRetentionRisk: randF(25, 45),
    classUtilization: randF(55, 78),
    refunds,
  };
});

export const dailySummaries: DailySummary[] = Array.from({ length: 90 }, (_, i) => {
  const d = daysAgo(i);
  return {
    date: d,
    branchId: BRANCH,
    totalAttendance: rand(40, 120),
    revenue: rand(15000, 80000),
    newMembers: rand(0, 4),
    highRiskCount: rand(10, 30),
  };
});
