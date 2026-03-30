import { useMemo } from 'react';
import { usePayments, useMembers } from '@/frontend/hooks/useSupabaseData';
import { calculateMonthlyRevenue, calculateRevenuePerSqFt } from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Loader2 } from 'lucide-react';

const COLORS = ['hsl(142,60%,45%)', 'hsl(200,70%,50%)', 'hsl(38,92%,50%)', 'hsl(280,60%,55%)'];

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function Revenue() {
  const paymentsQ = usePayments();
  const { data: members = [] } = useMembers();
  const payments = paymentsQ.data || [];
  const isLoading = paymentsQ.isLoading;
  const isError = paymentsQ.isError;

  const monthlyRev = useMemo(() => calculateMonthlyRevenue(payments), [payments]);
  const totalRev = payments.filter(p => !p.isRefund).reduce((s, p) => s + p.amount, 0);
  const refunds = payments.filter(p => p.isRefund).reduce((s, p) => s + Math.abs(p.amount), 0);
  const activeMembers = members.filter(m => m.status === 'active').length;
  const revPerSqFt = calculateRevenuePerSqFt(payments, 4000);
  const revPerMember = activeMembers > 0 ? Math.round(totalRev / activeMembers) : 0;

  const typeSplit = useMemo(() => {
    const map: Record<string, number> = {};
    payments.filter(p => !p.isRefund).forEach(p => { map[p.type] = (map[p.type] || 0) + p.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [payments]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Failed to load data. The network may be unstable.</p>
        <button onClick={() => paymentsQ.refetch()} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-sm hover:bg-muted transition-colors">Retry</button>
      </div>
    );
  }
  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Revenue Intelligence</h1>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total Revenue', value: formatINR(totalRev) },
          { label: 'Refunds', value: formatINR(refunds) },
          { label: 'Rev / Sq Ft', value: `₹${revPerSqFt}` },
          { label: 'Rev / Member', value: formatINR(revPerMember) },
          { label: 'Active Members', value: activeMembers },
        ].map(k => (
          <Card key={k.label} className="bg-card border-border">
            <CardContent className="p-3"><div className="text-[10px] text-muted-foreground uppercase">{k.label}</div><div className="text-lg font-bold">{k.value}</div></CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRev}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} tickFormatter={v => formatINR(v)} />
                <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="membership" stackId="a" fill="hsl(142,60%,45%)" name="Membership" />
                <Bar dataKey="pt" stackId="a" fill="hsl(200,70%,50%)" name="PT" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Revenue Split by Type</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2}>
                  {typeSplit.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
