import { useMemo } from 'react';
import { useTrainers, useMembers, usePayments, useAttendance } from '@/frontend/hooks/useSupabaseData';
import { usePermissions } from '@/frontend/hooks/usePermissions';
import { calculateTrainerRevenue } from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { Badge } from '@/frontend/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Loader2 } from 'lucide-react';

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function Trainers() {
  const trainersQ = useTrainers();
  const { data: members = [] } = useMembers();
  const { data: payments = [] } = usePayments();
  const { data: attendance = [] } = useAttendance();
  const { canViewSalary } = usePermissions();
  const trainers = trainersQ.data || [];
  const isLoading = trainersQ.isLoading;
  const isError = trainersQ.isError;

  const trainerData = useMemo(() => {
    return calculateTrainerRevenue(trainers, members, payments).map((t, i) => ({
      ...t,
      rank: i + 1,
      ptSessions: attendance.filter(a => a.trainerId === t.trainerId && a.type === 'pt').length,
      utilization: Math.min(100, Math.round((attendance.filter(a => a.trainerId === t.trainerId).length / Math.max(1, 90 * 8)) * 100)),
    }));
  }, [trainers, members, payments, attendance]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Failed to load data. The network may be unstable.</p>
        <button onClick={() => trainersQ.refetch()} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-sm hover:bg-muted transition-colors">Retry</button>
      </div>
    );
  }
  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const chartData = trainerData.slice(0, 8).map(t => ({ name: t.name.split(' ')[0], revenue: t.revenue, cost: t.cost, profit: t.profit }));

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Trainer Productivity & Profitability</h1>
      <Card className="bg-card border-border">
        <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Revenue vs Cost per Trainer</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} tickFormatter={v => formatINR(v)} />
              <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="revenue" fill="hsl(142,60%,45%)" name="Revenue" radius={[4, 4, 0, 0]} />
              {canViewSalary && <Bar dataKey="cost" fill="hsl(0,72%,51%)" name="Cost" radius={[4, 4, 0, 0]} />}
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs w-10">#</TableHead>
              <TableHead className="text-xs">Trainer</TableHead>
              <TableHead className="text-xs">PT Sessions</TableHead>
              <TableHead className="text-xs">Revenue</TableHead>
              {canViewSalary && <TableHead className="text-xs">Salary</TableHead>}
              {canViewSalary && <TableHead className="text-xs">Net Profit</TableHead>}
              <TableHead className="text-xs">Retention</TableHead>
              <TableHead className="text-xs hidden sm:table-cell">Utilization</TableHead>
              <TableHead className="text-xs hidden md:table-cell">Members</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trainerData.map(t => (
              <TableRow key={t.trainerId}>
                <TableCell className="font-bold text-sm">{t.rank}</TableCell>
                <TableCell className="text-sm font-medium">{t.name}</TableCell>
                <TableCell className="text-sm">{t.ptSessions}</TableCell>
                <TableCell className="text-sm text-primary">{formatINR(t.revenue)}</TableCell>
                {canViewSalary && <TableCell className="text-sm">{formatINR(t.salary)}</TableCell>}
                {canViewSalary && <TableCell className={`text-sm font-medium ${t.profit > 0 ? 'text-primary' : 'text-destructive'}`}>{formatINR(t.profit)}</TableCell>}
                <TableCell><Badge variant={t.retentionRate >= 70 ? 'default' : 'destructive'} className="text-[10px]">{t.retentionRate}%</Badge></TableCell>
                <TableCell className="text-sm hidden sm:table-cell">{t.utilization}%</TableCell>
                <TableCell className="text-sm hidden md:table-cell">{t.memberCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
