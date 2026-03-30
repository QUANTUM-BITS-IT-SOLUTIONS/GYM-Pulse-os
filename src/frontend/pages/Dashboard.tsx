import { useMemo } from 'react';
import { useMembers, useTrainers, usePayments, useAttendance, useClasses, usePackages } from '@/frontend/hooks/useSupabaseData';
import { usePermissions } from '@/frontend/hooks/usePermissions';
import {
  calculateMonthlyRevenue, calculateTrainerRevenue, calculateUtilization,
  calculateHighRiskMembers, calculateCashFlow, calculateUpsellCandidates,
  calculateRevenuePerSqFt, generateSmartInsights, INDUSTRY_BENCHMARKS
} from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Badge } from '@/frontend/components/ui/badge';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  IndianRupee, Users, ShieldAlert, TrendingUp, Dumbbell,
  Calendar, Heart, Wallet, AlertTriangle, CheckCircle, Info, Loader2
} from 'lucide-react';

const COLORS = ['hsl(142,60%,45%)', 'hsl(200,70%,50%)', 'hsl(38,92%,50%)', 'hsl(280,60%,55%)', 'hsl(0,72%,51%)', 'hsl(170,60%,45%)', 'hsl(320,60%,55%)', 'hsl(60,70%,50%)'];

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function Dashboard() {
  const membersQ = useMembers();
  const trainersQ = useTrainers();
  const paymentsQ = usePayments();
  const attendanceQ = useAttendance();
  const classesQ = useClasses();
  const packagesQ = usePackages();
  const { canViewRevenue, canViewCashFlow } = usePermissions();

  const members = membersQ.data || [];
  const trainers = trainersQ.data || [];
  const payments = paymentsQ.data || [];
  const attendance = attendanceQ.data || [];
  const classes = classesQ.data || [];
  const packages = packagesQ.data || [];

  const loading = membersQ.isLoading || trainersQ.isLoading || paymentsQ.isLoading || attendanceQ.isLoading;
  const hasError = membersQ.isError || trainersQ.isError || paymentsQ.isError || attendanceQ.isError;

  const monthlyRev = useMemo(() => calculateMonthlyRevenue(payments), [payments]);
  const trainerRev = useMemo(() => calculateTrainerRevenue(trainers, members, payments), [trainers, members, payments]);
  const utilization = useMemo(() => calculateUtilization(classes, attendance), [classes, attendance]);
  const highRisk = useMemo(() => calculateHighRiskMembers(members, payments, attendance), [members, payments, attendance]);
  const cashFlow = useMemo(() => calculateCashFlow(payments), [payments]);
  const upsellCount = useMemo(() => calculateUpsellCandidates(members, packages, attendance).length, [members, packages, attendance]);
  const insights = useMemo(() => generateSmartInsights(members, trainers, payments, attendance, packages, classes), [members, trainers, payments, attendance, packages, classes]);

  const activeMembers = members.filter(m => m.status === 'active').length;
  const retentionRate = Math.round((activeMembers / Math.max(1, members.length)) * 100);
  const currentMonthRev = monthlyRev.length > 0 ? monthlyRev[monthlyRev.length - 1].total : 0;
  const avgRevPerTrainer = trainerRev.length > 0 ? Math.round(trainerRev.reduce((s, t) => s + t.revenue, 0) / trainerRev.length) : 0;
  const avgUtilization = utilization.length > 0 ? Math.round(utilization.reduce((s, u) => s + u.utilization, 0) / utilization.length) : 0;
  const revPerSqFt = calculateRevenuePerSqFt(payments, 4000);

  const pkgDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    members.forEach(m => {
      const pkg = packages.find(p => p.id === m.packageId);
      const name = pkg?.name || 'Unknown';
      counts[name] = (counts[name] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [members, packages]);

  const attendanceTrend = useMemo(() => {
    const data: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date('2025-02-28');
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      data.push({ date: ds.slice(5), count: attendance.filter(a => a.date === ds).length });
    }
    return data;
  }, [attendance]);

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Failed to load data. The network may be unstable.</p>
        <button onClick={() => { membersQ.refetch(); trainersQ.refetch(); paymentsQ.refetch(); attendanceQ.refetch(); }} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-sm hover:bg-muted transition-colors">
          Retry
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const kpis = [
    { label: 'Monthly Revenue', value: formatINR(currentMonthRev), icon: IndianRupee, color: 'text-primary' },
    { label: 'Active Members', value: activeMembers, icon: Users, color: 'text-primary' },
    { label: 'Retention Rate', value: `${retentionRate}%`, icon: Heart, color: retentionRate >= INDUSTRY_BENCHMARKS.retentionRate ? 'text-primary' : 'text-destructive' },
    { label: 'High-Risk Members', value: highRisk.length, icon: ShieldAlert, color: highRisk.length > 20 ? 'text-destructive' : 'text-warning' },
    { label: 'Rev / Trainer', value: formatINR(avgRevPerTrainer), icon: Dumbbell, color: 'text-primary' },
    { label: 'Class Utilization', value: `${avgUtilization}%`, icon: Calendar, color: avgUtilization >= INDUSTRY_BENCHMARKS.classUtilization ? 'text-primary' : 'text-warning' },
    ...(canViewCashFlow ? [{ label: 'Cash Flow Health', value: `${100 - cashFlow.overduePercent}%`, icon: Wallet, color: cashFlow.overduePercent < 15 ? 'text-primary' : 'text-destructive' }] : []),
    { label: 'Upsell Ready', value: upsellCount, icon: TrendingUp, color: 'text-primary' },
  ];

  const insightIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-warning shrink-0" />;
      case 'positive': return <CheckCircle className="h-4 w-4 text-primary shrink-0" />;
      default: return <Info className="h-4 w-4 text-muted-foreground shrink-0" />;
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Command Center</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {kpis.map(kpi => (
          <Card key={kpi.label} className="bg-card border-border">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <kpi.icon className={`h-3.5 w-3.5 ${kpi.color}`} />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{kpi.label}</span>
              </div>
              <div className="text-xl font-bold">{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {canViewRevenue && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Revenue by Month</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRev}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} tickFormatter={v => formatINR(v)} />
                  <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
                  <Bar dataKey="membership" stackId="a" fill="hsl(142,60%,45%)" name="Membership" />
                  <Bar dataKey="pt" stackId="a" fill="hsl(200,70%,50%)" radius={[2, 2, 0, 0]} name="PT" />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Attendance Trend (14 days)</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} />
                  <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
                  <Line type="monotone" dataKey="count" stroke="hsl(142,60%,45%)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Revenue per Trainer</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trainerRev.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(215,15%,55%)' }} tickFormatter={v => formatINR(v)} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'hsl(215,15%,55%)' }} width={80} />
                <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="revenue" fill="hsl(142,60%,45%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Package Distribution</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pkgDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} paddingAngle={2}>
                  {pkgDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Class Utilization</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilization.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'hsl(215,15%,55%)' }} angle={-45} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(215,15%,55%)' }} />
                <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
                <Bar dataKey="utilization" fill="hsl(200,70%,50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Smart Insights</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="space-y-2">
            {insights.map(insight => (
              <div key={insight.id} className="flex items-start gap-2 text-sm p-2 rounded bg-muted/50">
                {insightIcon(insight.severity)}
                <span>{insight.message}</span>
                {insight.type === 'benchmark' && <Badge variant="outline" className="ml-auto text-[10px] shrink-0">Benchmark</Badge>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
