import { useMemo } from 'react';
import { useMembers, usePayments, useAttendance } from '@/frontend/hooks/useSupabaseData';
import { calculateHighRiskMembers, calculateCohortRetention } from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Badge } from '@/frontend/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, Loader2 } from 'lucide-react';

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n}`;
}

export default function Retention() {
  const { data: members = [], isLoading } = useMembers();
  const { data: payments = [] } = usePayments();
  const { data: attendance = [] } = useAttendance();

  const highRisk = useMemo(() => calculateHighRiskMembers(members, payments, attendance), [members, payments, attendance]);
  const cohorts = useMemo(() => calculateCohortRetention(members), [members]);
  const revenueAtRisk = highRisk.reduce((s, r) => s + r.member.totalRevenue, 0);

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Retention & Cohort Analysis</h1>
      <Card className="bg-card border-border border-l-4 border-l-destructive">
        <CardContent className="p-4 flex items-center gap-3">
          <ShieldAlert className="h-6 w-6 text-destructive" />
          <div><div className="text-lg font-bold">{highRisk.length} High-Risk Members</div><div className="text-sm text-muted-foreground">{formatINR(revenueAtRisk)} total revenue at risk</div></div>
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Cohort Retention Curve</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cohorts}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
              <Line type="monotone" dataKey="retention" stroke="hsl(142,60%,45%)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead className="text-xs">Member</TableHead><TableHead className="text-xs">Risk Score</TableHead><TableHead className="text-xs hidden sm:table-cell">Last Visit</TableHead><TableHead className="text-xs hidden md:table-cell">Status</TableHead><TableHead className="text-xs">Revenue</TableHead></TableRow></TableHeader>
          <TableBody>
            {highRisk.slice(0, 25).map(({ member, risk }) => (
              <TableRow key={member.id}>
                <TableCell className="text-sm font-medium">{member.name}</TableCell>
                <TableCell><Badge className="bg-destructive text-destructive-foreground text-[10px]">{risk}</Badge></TableCell>
                <TableCell className="text-xs hidden sm:table-cell">{member.lastVisit}</TableCell>
                <TableCell className="text-xs capitalize hidden md:table-cell">{member.status}</TableCell>
                <TableCell className="text-sm">{formatINR(member.totalRevenue)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
