import { useState } from 'react';
import { useMembers, useAddAttendance, useAddPayment, useAddAuditEntry } from '@/frontend/hooks/useSupabaseData';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { Button } from '@/frontend/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/frontend/components/ui/select';
import { Textarea } from '@/frontend/components/ui/textarea';
import { useToast } from '@/frontend/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function DataConsole() {
  const { data: members = [], isLoading } = useMembers();
  const addAttendance = useAddAttendance();
  const addPayment = useAddPayment();
  const addAudit = useAddAuditEntry();
  const { toast } = useToast();

  const [attMember, setAttMember] = useState('');
  const [attDate, setAttDate] = useState('2025-02-28');
  const [attType, setAttType] = useState<'gym' | 'class' | 'pt'>('gym');

  const [payMember, setPayMember] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'cash' | 'online' | 'emi'>('cash');

  const [csvText, setCsvText] = useState('');

  const handleAddAttendance = () => {
    if (!attMember) return;
    addAttendance.mutate({ memberId: attMember, date: attDate, type: attType, checkIn: '09:00', checkOut: '10:00' }, {
      onSuccess: () => {
        addAudit.mutate({ action: 'attendance_add', entityType: 'attendance', entityId: attMember, details: `Manual attendance for ${attMember}` });
        toast({ title: 'Attendance recorded' });
      },
    });
  };

  const handleAddPayment = () => {
    if (!payMember || !payAmount) return;
    addPayment.mutate({ memberId: payMember, amount: parseInt(payAmount), paymentMode: payMode }, {
      onSuccess: () => {
        addAudit.mutate({ action: 'payment_add', entityType: 'payment', entityId: payMember, details: `Payment ₹${payAmount} from ${payMember}` });
        toast({ title: 'Payment recorded' });
      },
    });
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Data Input Console</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">Manual Attendance</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 space-y-3">
            <Select value={attMember} onValueChange={setAttMember}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select member" /></SelectTrigger>
              <SelectContent>{members.slice(0, 50).map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="date" value={attDate} onChange={e => setAttDate(e.target.value)} className="bg-secondary border-border" />
            <Select value={attType} onValueChange={v => setAttType(v as 'gym' | 'class' | 'pt')}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="gym">Gym</SelectItem><SelectItem value="class">Class</SelectItem><SelectItem value="pt">PT</SelectItem></SelectContent>
            </Select>
            <Button onClick={handleAddAttendance} className="w-full" disabled={addAttendance.isPending}>
              {addAttendance.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Record Attendance
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">Quick Payment</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 space-y-3">
            <Select value={payMember} onValueChange={setPayMember}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select member" /></SelectTrigger>
              <SelectContent>{members.slice(0, 50).map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="number" placeholder="Amount (₹)" value={payAmount} onChange={e => setPayAmount(e.target.value)} className="bg-secondary border-border" />
            <Select value={payMode} onValueChange={v => setPayMode(v as 'cash' | 'online' | 'emi')}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="online">Online</SelectItem><SelectItem value="emi">EMI</SelectItem></SelectContent>
            </Select>
            <Button onClick={handleAddPayment} className="w-full" disabled={addPayment.isPending}>
              {addPayment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Record Payment
            </Button>
          </CardContent>
        </Card>
      </div>
      <Card className="bg-card border-border">
        <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">Bulk CSV Upload (Attendance)</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 space-y-3">
          <div className="text-xs text-muted-foreground">Format: memberId, date (YYYY-MM-DD), type (gym/class/pt) — one per line</div>
          <Textarea placeholder="mem_0001, 2025-02-28, gym&#10;mem_0002, 2025-02-28, class" value={csvText} onChange={e => setCsvText(e.target.value)} className="bg-secondary border-border font-mono text-xs" rows={6} />
          <Button disabled={!csvText.trim()} className="w-full" onClick={() => toast({ title: 'CSV upload coming soon' })}>Upload CSV Data</Button>
        </CardContent>
      </Card>
    </div>
  );
}
