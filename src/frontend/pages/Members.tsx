import { useMemo, useState } from 'react';
import { useMembers, usePayments, useAttendance, usePackages, useAddMember, useUpdateMember } from '@/frontend/hooks/useSupabaseData';
import { usePermissions } from '@/frontend/hooks/usePermissions';
import { calculateRetentionRisk, calculateMemberLTV, calculateHighRiskMembers } from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Badge } from '@/frontend/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Search, ChevronLeft, ChevronRight, ShieldAlert, Loader2, Plus, Pencil } from 'lucide-react';
import MemberFormDialog, { type MemberFormData } from '@/frontend/components/MemberFormDialog';
import { toast } from 'sonner';
import type { Member } from '@/backend/types';

const PAGE_SIZE = 20;

function riskColor(score: number) {
  if (score > 60) return 'bg-destructive text-destructive-foreground';
  if (score > 35) return 'bg-warning text-warning-foreground';
  return 'bg-primary text-primary-foreground';
}

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function Members() {
  const membersQ = useMembers();
  const paymentsQ = usePayments();
  const { data: attendance = [] } = useAttendance();
  const { data: packages = [] } = usePackages();
  const { filterMembersByRole } = usePermissions();

  const members = membersQ.data || [];
  const payments = paymentsQ.data || [];
  const isLoading = membersQ.isLoading || paymentsQ.isLoading;
  const isError = membersQ.isError || paymentsQ.isError;

  const addMember = useAddMember();
  const updateMember = useUpdateMember();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const handleSubmit = (data: MemberFormData) => {
    if (editingMember) {
      updateMember.mutate({ id: editingMember.id, ...data }, {
        onSuccess: () => { toast.success('Member updated'); setDialogOpen(false); setEditingMember(null); },
        onError: (e) => toast.error(`Failed: ${e.message}`),
      });
    } else {
      addMember.mutate(data, {
        onSuccess: () => { toast.success('Member added'); setDialogOpen(false); },
        onError: (e) => toast.error(`Failed: ${e.message}`),
      });
    }
  };

  const openEdit = (m: Member, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingMember(m);
    setDialogOpen(true);
  };

  const filteredMembers = useMemo(() => {
    let list = filterMembersByRole(members);
    if (search) list = list.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
    return list.map(m => ({
      ...m,
      risk: calculateRetentionRisk(m, payments, attendance),
      ltv: calculateMemberLTV(m, payments),
      packageName: packages.find(p => p.id === m.packageId)?.name || 'N/A',
      recentPayment: payments.filter(p => p.memberId === m.id).sort((a, b) => b.date.localeCompare(a.date))[0],
    }));
  }, [members, payments, attendance, packages, search, filterMembersByRole]);

  const highRisk = useMemo(() => calculateHighRiskMembers(members, payments, attendance), [members, payments, attendance]);
  const revenueAtRisk = highRisk.reduce((s, r) => s + r.member.totalRevenue, 0);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Failed to load data. The network may be unstable.</p>
        <button onClick={() => { membersQ.refetch(); paymentsQ.refetch(); }} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-sm hover:bg-muted transition-colors">Retry</button>
      </div>
    );
  }
  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const totalPages = Math.ceil(filteredMembers.length / PAGE_SIZE);
  const pageData = filteredMembers.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const selected = selectedId ? filteredMembers.find(m => m.id === selectedId) : null;
  const selectedAtt = selectedId ? attendance.filter(a => a.memberId === selectedId).slice(0, 20) : [];
  const selectedPay = selectedId ? payments.filter(p => p.memberId === selectedId).slice(0, 10) : [];

  if (selected) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)} className="text-muted-foreground">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Members
        </Button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 bg-card border-border">
            <CardHeader className="p-4 pb-2"><CardTitle className="text-base">{selected.name}</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><span className="text-muted-foreground text-xs">Package</span><div className="font-medium">{selected.packageName}</div></div>
                <div><span className="text-muted-foreground text-xs">Joined</span><div className="font-medium">{selected.joinDate}</div></div>
                <div><span className="text-muted-foreground text-xs">Last Visit</span><div className="font-medium">{selected.lastVisit}</div></div>
                <div><span className="text-muted-foreground text-xs">Status</span><div className="font-medium capitalize">{selected.status}</div></div>
                <div><span className="text-muted-foreground text-xs">LTV</span><div className="font-medium">{formatINR(selected.ltv)}</div></div>
                <div><span className="text-muted-foreground text-xs">Streak</span><div className="font-medium">{selected.engagementStreak} days</div></div>
                <div><span className="text-muted-foreground text-xs">Satisfaction</span><div className="font-medium">{selected.satisfactionRating}/5</div></div>
                <div><span className="text-muted-foreground text-xs">Risk Score</span><Badge className={`${riskColor(selected.risk)} text-xs`}>{selected.risk}</Badge></div>
              </div>
              <div>
                <h3 className="text-xs font-medium text-muted-foreground mb-2 uppercase">Recent Attendance</h3>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {selectedAtt.map(a => (
                    <div key={a.id} className="text-xs bg-muted p-1.5 rounded">
                      <div className="font-medium">{a.date.slice(5)}</div>
                      <div className="text-muted-foreground">{a.type}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-medium text-muted-foreground mb-2 uppercase">Payment History</h3>
                <Table>
                  <TableHeader>
                    <TableRow><TableHead className="text-xs">Date</TableHead><TableHead className="text-xs">Amount</TableHead><TableHead className="text-xs">Mode</TableHead><TableHead className="text-xs">Status</TableHead></TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedPay.map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="text-xs">{p.date}</TableCell>
                        <TableCell className="text-xs">{formatINR(p.amount)}</TableCell>
                        <TableCell className="text-xs capitalize">{p.paymentMode}</TableCell>
                        <TableCell className="text-xs"><Badge variant={p.status === 'paid' ? 'default' : 'destructive'} className="text-[10px]">{p.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">Risk Breakdown</CardTitle></CardHeader>
            <CardContent className="p-4 pt-0 text-sm space-y-2">
              {[
                { label: 'Visit Recency', factor: selected.lastVisit },
                { label: 'Payment Status', factor: selected.recentPayment?.status || 'N/A' },
                { label: 'Engagement Streak', factor: `${selected.engagementStreak} days` },
                { label: 'PT Interactions', factor: selected.ptInteractionCount },
                { label: 'Satisfaction', factor: `${selected.satisfactionRating}/5` },
                { label: 'Class Variety', factor: `${(selected.classVarietyIndex * 100).toFixed(0)}%` },
                { label: 'Renewal', factor: selected.renewalDate },
              ].map(r => (
                <div key={r.label} className="flex justify-between">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className="font-medium">{String(r.factor)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Members</h1>
        <Button size="sm" onClick={() => { setEditingMember(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Member
        </Button>
      </div>
      <Card className="bg-card border-border border-l-4 border-l-destructive">
        <CardContent className="p-3 flex items-center gap-3">
          <ShieldAlert className="h-5 w-5 text-destructive" />
          <div>
            <span className="text-sm font-medium">{highRisk.length} high-risk members</span>
            <span className="text-muted-foreground text-sm ml-2">— {formatINR(revenueAtRisk)} revenue at risk</span>
          </div>
        </CardContent>
      </Card>
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search members..." value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} className="pl-9 h-9 bg-secondary border-border" />
        </div>
        <span className="text-xs text-muted-foreground">{filteredMembers.length} members</span>
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Name</TableHead>
              <TableHead className="text-xs">Package</TableHead>
              <TableHead className="text-xs hidden sm:table-cell">Joined</TableHead>
              <TableHead className="text-xs hidden md:table-cell">Last Visit</TableHead>
              <TableHead className="text-xs">Risk</TableHead>
              <TableHead className="text-xs hidden sm:table-cell">Payment</TableHead>
              <TableHead className="text-xs hidden lg:table-cell">LTV</TableHead>
              <TableHead className="text-xs w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageData.map(m => (
              <TableRow key={m.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedId(m.id)}>
                <TableCell className="text-sm font-medium">{m.name}</TableCell>
                <TableCell className="text-xs">{m.packageName}</TableCell>
                <TableCell className="text-xs hidden sm:table-cell">{m.joinDate.slice(5)}</TableCell>
                <TableCell className="text-xs hidden md:table-cell">{m.lastVisit?.slice(5)}</TableCell>
                <TableCell><Badge className={`${riskColor(m.risk)} text-[10px]`}>{m.risk}</Badge></TableCell>
                <TableCell className="hidden sm:table-cell"><Badge variant={m.recentPayment?.status === 'paid' ? 'secondary' : 'destructive'} className="text-[10px]">{m.recentPayment?.status || 'N/A'}</Badge></TableCell>
                <TableCell className="text-xs hidden lg:table-cell">{formatINR(m.ltv)}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => openEdit(m, e)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Page {page + 1} of {totalPages}</span>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" className="h-7 w-7" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <MemberFormDialog
        open={dialogOpen}
        onOpenChange={(v) => { setDialogOpen(v); if (!v) setEditingMember(null); }}
        member={editingMember}
        onSubmit={handleSubmit}
        isSubmitting={addMember.isPending || updateMember.isPending}
      />
    </div>
  );
}
