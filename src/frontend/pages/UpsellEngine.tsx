import { useMemo } from 'react';
import { useMembers, usePackages, useAttendance } from '@/frontend/hooks/useSupabaseData';
import { calculateUpsellCandidates } from '@/backend/analytics';
import { Card, CardContent } from '@/frontend/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { Badge } from '@/frontend/components/ui/badge';
import { TrendingUp, Loader2 } from 'lucide-react';

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function UpsellEngine() {
  const { data: members = [], isLoading } = useMembers();
  const { data: packages = [] } = usePackages();
  const { data: attendance = [] } = useAttendance();

  const candidates = useMemo(() => {
    return calculateUpsellCandidates(members, packages, attendance).map(m => ({
      ...m, packageName: packages.find(p => p.id === m.packageId)?.name || 'N/A',
      att30: attendance.filter(a => a.memberId === m.id).length,
    }));
  }, [members, packages, attendance]);

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const opportunity = candidates.length * 3000 * 3;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Upsell Opportunity Engine</h1>
      <Card className="bg-card border-border border-l-4 border-l-primary">
        <CardContent className="p-4 flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-primary" />
          <div><div className="text-lg font-bold">{candidates.length} members eligible for PT upsell</div><div className="text-sm text-muted-foreground">{formatINR(opportunity)} projected opportunity (3 months)</div></div>
        </CardContent>
      </Card>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead className="text-xs">Member</TableHead><TableHead className="text-xs">Current Package</TableHead><TableHead className="text-xs">Attendance</TableHead><TableHead className="text-xs hidden sm:table-cell">Satisfaction</TableHead><TableHead className="text-xs">Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {candidates.slice(0, 30).map(m => (
              <TableRow key={m.id}>
                <TableCell className="text-sm font-medium">{m.name}</TableCell>
                <TableCell className="text-xs">{m.packageName}</TableCell>
                <TableCell className="text-sm">{m.att30} visits</TableCell>
                <TableCell className="text-sm hidden sm:table-cell">{m.satisfactionRating}/5</TableCell>
                <TableCell><Badge className="bg-primary text-primary-foreground text-[10px] cursor-pointer">Suggest PT</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
