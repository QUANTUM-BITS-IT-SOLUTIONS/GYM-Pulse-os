import { useState, useMemo } from 'react';
import { useMembers, usePayments } from '@/frontend/hooks/useSupabaseData';
import { simulateGrowth, calculateMonthlyRevenue } from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Slider } from '@/frontend/components/ui/slider';
import { Loader2 } from 'lucide-react';

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function GrowthSimulator() {
  const { data: members = [], isLoading } = useMembers();
  const { data: payments = [] } = usePayments();
  const [retention, setRetention] = useState(5);
  const [ptAdoption, setPtAdoption] = useState(10);
  const [utilization, setUtilization] = useState(8);

  const monthlyRev = useMemo(() => calculateMonthlyRevenue(payments), [payments]);
  const currentRev = monthlyRev.length > 0 ? monthlyRev[monthlyRev.length - 1].total : 0;
  const activeMembers = members.filter(m => m.status === 'active').length;
  const avgRevPerMember = activeMembers > 0 ? currentRev / activeMembers : 0;

  const projection = useMemo(
    () => simulateGrowth(currentRev, activeMembers, retention, ptAdoption, utilization, avgRevPerMember),
    [currentRev, activeMembers, retention, ptAdoption, utilization, avgRevPerMember]
  );

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Growth Simulator</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Adjust Parameters</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 space-y-6">
            <div><div className="flex justify-between text-sm mb-2"><span className="text-muted-foreground">Retention Improvement</span><span className="font-medium text-primary">+{retention}%</span></div><Slider value={[retention]} onValueChange={v => setRetention(v[0])} min={0} max={20} step={1} /></div>
            <div><div className="flex justify-between text-sm mb-2"><span className="text-muted-foreground">PT Adoption Increase</span><span className="font-medium text-primary">+{ptAdoption}%</span></div><Slider value={[ptAdoption]} onValueChange={v => setPtAdoption(v[0])} min={0} max={30} step={1} /></div>
            <div><div className="flex justify-between text-sm mb-2"><span className="text-muted-foreground">Utilization Improvement</span><span className="font-medium text-primary">+{utilization}%</span></div><Slider value={[utilization]} onValueChange={v => setUtilization(v[0])} min={0} max={25} step={1} /></div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Projected Annual Impact</CardTitle></CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
            {[
              { label: 'Retention Impact', value: projection.retentionImpact },
              { label: 'PT Adoption Impact', value: projection.ptImpact },
              { label: 'Utilization Impact', value: projection.utilizationImpact },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="text-lg font-bold text-primary">+{formatINR(item.value)}</span>
              </div>
            ))}
            <div className="border-t border-border pt-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Annual Impact</span>
                <span className="text-2xl font-bold text-primary">+{formatINR(projection.totalAnnualImpact)}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">Current monthly: {formatINR(currentRev)} → Projected: {formatINR(currentRev + projection.totalAnnualImpact / 12)}/month</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
