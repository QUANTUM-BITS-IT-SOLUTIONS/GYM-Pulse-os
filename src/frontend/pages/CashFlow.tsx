import { useMemo } from 'react';
import { usePayments } from '@/frontend/hooks/useSupabaseData';
import { calculateCashFlow } from '@/backend/analytics';
import { Card, CardContent } from '@/frontend/components/ui/card';
import { Wallet, AlertTriangle, ArrowDownLeft, CreditCard, Loader2 } from 'lucide-react';

function formatINR(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function CashFlow() {
  const { data: payments = [], isLoading } = usePayments();
  const cf = useMemo(() => calculateCashFlow(payments), [payments]);
  const volatility = cf.overduePercent > 20 ? 'High' : cf.overduePercent > 10 ? 'Medium' : 'Low';

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Cash Flow Intelligence</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-card border-border"><CardContent className="p-4"><div className="flex items-center gap-2 mb-2"><Wallet className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Expected (30d)</span></div><div className="text-2xl font-bold">{formatINR(cf.expectedCollections)}</div></CardContent></Card>
        <Card className="bg-card border-border"><CardContent className="p-4"><div className="flex items-center gap-2 mb-2"><AlertTriangle className={`h-4 w-4 ${cf.overduePercent > 15 ? 'text-destructive' : 'text-warning'}`} /><span className="text-xs text-muted-foreground">Overdue %</span></div><div className={`text-2xl font-bold ${cf.overduePercent > 15 ? 'text-destructive' : 'text-warning'}`}>{cf.overduePercent}%</div><div className="text-xs text-muted-foreground">{cf.overdueCount} payments</div></CardContent></Card>
        <Card className="bg-card border-border"><CardContent className="p-4"><div className="flex items-center gap-2 mb-2"><ArrowDownLeft className="h-4 w-4 text-destructive" /><span className="text-xs text-muted-foreground">Refunds (30d)</span></div><div className="text-2xl font-bold text-destructive">{formatINR(cf.refundTotal)}</div></CardContent></Card>
        <Card className="bg-card border-border"><CardContent className="p-4"><div className="flex items-center gap-2 mb-2"><CreditCard className="h-4 w-4 text-muted-foreground" /><span className="text-xs text-muted-foreground">EMI Tracking</span></div><div className="text-2xl font-bold">{cf.emiCount}</div><div className="text-xs text-muted-foreground">active EMIs</div></CardContent></Card>
      </div>
      <Card className="bg-card border-border"><CardContent className="p-4"><div className="text-sm font-medium mb-2">Revenue Volatility</div><div className={`text-lg font-bold ${volatility === 'High' ? 'text-destructive' : volatility === 'Medium' ? 'text-warning' : 'text-primary'}`}>{volatility} Risk</div><div className="text-xs text-muted-foreground mt-1">Based on overdue rate, refund trend, and payment mode distribution</div></CardContent></Card>
    </div>
  );
}
