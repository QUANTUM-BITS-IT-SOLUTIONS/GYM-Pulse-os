import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/frontend/components/ui/dialog';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Label } from '@/frontend/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/frontend/components/ui/select';
import { usePackages, useTrainers } from '@/frontend/hooks/useSupabaseData';
import type { Member, MemberStatus } from '@/backend/types';

interface MemberFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member?: Member | null;
  onSubmit: (data: MemberFormData) => void;
  isSubmitting?: boolean;
}

export interface MemberFormData {
  name: string;
  email: string;
  phone: string;
  packageId: string;
  trainerId: string | null;
  status: MemberStatus;
  joinDate: string;
  renewalDate: string;
}

export default function MemberFormDialog({ open, onOpenChange, member, onSubmit, isSubmitting }: MemberFormDialogProps) {
  const { data: packages = [] } = usePackages();
  const { data: trainers = [] } = useTrainers();

  const [form, setForm] = useState<MemberFormData>({
    name: '', email: '', phone: '', packageId: '', trainerId: null,
    status: 'active', joinDate: new Date().toISOString().split('T')[0],
    renewalDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
  });

  useEffect(() => {
    if (member) {
      setForm({
        name: member.name, email: member.email, phone: member.phone,
        packageId: member.packageId || '', trainerId: member.trainerId,
        status: member.status, joinDate: member.joinDate, renewalDate: member.renewalDate,
      });
    } else {
      setForm({
        name: '', email: '', phone: '', packageId: '', trainerId: null,
        status: 'active', joinDate: new Date().toISOString().split('T')[0],
        renewalDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
      });
    }
  }, [member, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle>{member ? 'Edit Member' : 'Add New Member'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label htmlFor="name" className="text-xs">Name *</Label>
              <Input id="name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="h-9 bg-secondary border-border" />
            </div>
            <div>
              <Label htmlFor="email" className="text-xs">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="h-9 bg-secondary border-border" />
            </div>
            <div>
              <Label htmlFor="phone" className="text-xs">Phone</Label>
              <Input id="phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="h-9 bg-secondary border-border" />
            </div>
            <div>
              <Label className="text-xs">Package</Label>
              <Select value={form.packageId} onValueChange={v => setForm(f => ({ ...f, packageId: v }))}>
                <SelectTrigger className="h-9 bg-secondary border-border"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {packages.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Trainer</Label>
              <Select value={form.trainerId || 'none'} onValueChange={v => setForm(f => ({ ...f, trainerId: v === 'none' ? null : v }))}>
                <SelectTrigger className="h-9 bg-secondary border-border"><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {trainers.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as MemberStatus }))}>
                <SelectTrigger className="h-9 bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="frozen">Frozen</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="joinDate" className="text-xs">Join Date</Label>
              <Input id="joinDate" type="date" value={form.joinDate} onChange={e => setForm(f => ({ ...f, joinDate: e.target.value }))} className="h-9 bg-secondary border-border" />
            </div>
            <div>
              <Label htmlFor="renewalDate" className="text-xs">Renewal Date</Label>
              <Input id="renewalDate" type="date" value={form.renewalDate} onChange={e => setForm(f => ({ ...f, renewalDate: e.target.value }))} className="h-9 bg-secondary border-border" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || !form.name}>
              {isSubmitting ? 'Saving...' : member ? 'Update' : 'Add Member'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
