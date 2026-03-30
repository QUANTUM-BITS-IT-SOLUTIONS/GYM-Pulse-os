import { useMemo } from 'react';
import { usePackages, useMembers, usePayments } from '@/frontend/hooks/useSupabaseData';
import { calculatePackageProfitability } from '@/backend/analytics';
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

function marginColor(margin: number) {
  if (margin >= 70) return 'text-primary';
  if (margin >= 50) return 'text-foreground';
  if (margin >= 30) return 'text-warning';
  return 'text-destructive';
}

export default function Packages() {
  const { data: packages = [], isLoading } = usePackages();
  const { data: members = [] } = useMembers();
  const { data: payments = [] } = usePayments();

  const profitData = useMemo(() => calculatePackageProfitability(packages, members, payments), [packages, members, payments]);
  const chartData = profitData.map(p => ({ name: p.name.length > 12 ? p.name.slice(0, 12) + '…' : p.name, revenue: p.totalRevenue, trainerCost: p.trainerCost, margin: p.netMargin }));

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Package Profitability</h1>
      <Card className="bg-card border-border">
        <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Revenue vs Trainer Cost</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(215,15%,55%)' }} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(215,15%,55%)' }} tickFormatter={v => formatINR(v)} />
              <Tooltip contentStyle={{ background: 'hsl(220,18%,10%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="revenue" fill="hsl(142,60%,45%)" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="trainerCost" fill="hsl(0,72%,51%)" name="Trainer Cost" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader><TableRow>
            <TableHead className="text-xs">Package</TableHead><TableHead className="text-xs">Price</TableHead><TableHead className="text-xs">Members</TableHead>
            <TableHead className="text-xs">Retention</TableHead><TableHead className="text-xs">Revenue</TableHead>
            <TableHead className="text-xs hidden sm:table-cell">Trainer Cost</TableHead><TableHead className="text-xs">Net Margin</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {profitData.map(p => (
              <TableRow key={p.packageId}>
                <TableCell className="text-sm font-medium">{p.name}</TableCell>
                <TableCell className="text-sm">₹{p.price.toLocaleString()}</TableCell>
                <TableCell className="text-sm">{p.memberCount}</TableCell>
                <TableCell><Badge variant={p.retentionRate >= 70 ? 'default' : 'destructive'} className="text-[10px]">{p.retentionRate}%</Badge></TableCell>
                <TableCell className="text-sm">{formatINR(p.totalRevenue)}</TableCell>
                <TableCell className="text-sm hidden sm:table-cell">{formatINR(p.trainerCost)}</TableCell>
                <TableCell className={`text-sm font-bold ${marginColor(p.netMargin)}`}>{p.netMargin}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
