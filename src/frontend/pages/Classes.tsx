import { useMemo } from 'react';
import { useClasses, useAttendance } from '@/frontend/hooks/useSupabaseData';
import { calculateUtilization } from '@/backend/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { Badge } from '@/frontend/components/ui/badge';
import { Loader2 } from 'lucide-react';
import type { DayOfWeek } from '@/backend/types';

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_SLOTS = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

function heatColor(util: number) {
  if (util > 90) return 'bg-destructive/70';
  if (util > 70) return 'bg-primary/60';
  if (util > 50) return 'bg-primary/30';
  if (util > 0) return 'bg-warning/30';
  return 'bg-muted';
}

export default function Classes() {
  const { data: classes = [], isLoading } = useClasses();
  const { data: attendance = [] } = useAttendance();

  const utilData = useMemo(() => calculateUtilization(classes, attendance), [classes, attendance]);

  const heatmap = useMemo(() => {
    const grid: Record<string, Record<string, number>> = {};
    for (const day of DAYS) { grid[day] = {}; for (const slot of TIME_SLOTS) grid[day][slot] = 0; }
    for (const u of utilData) {
      if (grid[u.dayOfWeek]?.[u.startTime] !== undefined) grid[u.dayOfWeek][u.startTime] = Math.max(grid[u.dayOfWeek][u.startTime], u.utilization);
    }
    return grid;
  }, [utilData]);

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const underperforming = utilData.filter(u => u.status === 'underperforming').length;
  const overbooked = utilData.filter(u => u.status === 'overbooked').length;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Class Capacity & Utilization</h1>
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-card border-border"><CardContent className="p-3"><div className="text-xs text-muted-foreground">Total Classes</div><div className="text-xl font-bold">{classes.length}</div></CardContent></Card>
        <Card className="bg-card border-border border-l-4 border-l-warning"><CardContent className="p-3"><div className="text-xs text-muted-foreground">Underperforming</div><div className="text-xl font-bold text-warning">{underperforming}</div></CardContent></Card>
        <Card className="bg-card border-border border-l-4 border-l-destructive"><CardContent className="p-3"><div className="text-xs text-muted-foreground">Overbooked</div><div className="text-xl font-bold text-destructive">{overbooked}</div></CardContent></Card>
      </div>
      <Card className="bg-card border-border">
        <CardHeader className="p-4 pb-2"><CardTitle className="text-sm font-medium">Utilization Heatmap — Days × Time Slots</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 overflow-x-auto">
          <div className="min-w-[600px]">
            <div className="grid gap-1" style={{ gridTemplateColumns: `80px repeat(${TIME_SLOTS.length}, 1fr)` }}>
              <div />
              {TIME_SLOTS.map(t => <div key={t} className="text-[10px] text-muted-foreground text-center">{t}</div>)}
              {DAYS.map(day => (
                <>{/* eslint-disable-next-line react/jsx-key */}
                  <div key={day} className="text-xs text-muted-foreground flex items-center">{day}</div>
                  {TIME_SLOTS.map(slot => (
                    <div key={`${day}-${slot}`} className={`h-8 rounded ${heatColor(heatmap[day]?.[slot] || 0)} flex items-center justify-center`}>
                      {heatmap[day]?.[slot] ? <span className="text-[10px] font-medium">{Math.round(heatmap[day][slot])}%</span> : null}
                    </div>
                  ))}
                </>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Class</TableHead><TableHead className="text-xs">Day</TableHead><TableHead className="text-xs">Time</TableHead>
              <TableHead className="text-xs">Capacity</TableHead><TableHead className="text-xs">Avg Att.</TableHead><TableHead className="text-xs">Utilization</TableHead>
              <TableHead className="text-xs hidden sm:table-cell">Rev/Hour</TableHead><TableHead className="text-xs">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {utilData.map(u => (
              <TableRow key={u.classId}>
                <TableCell className="text-sm font-medium">{u.name}</TableCell>
                <TableCell className="text-xs">{u.dayOfWeek}</TableCell>
                <TableCell className="text-xs">{u.startTime}</TableCell>
                <TableCell className="text-sm">{u.capacity}</TableCell>
                <TableCell className="text-sm">{u.avgAttendance}</TableCell>
                <TableCell className="text-sm">{u.utilization}%</TableCell>
                <TableCell className="text-sm hidden sm:table-cell">₹{u.revenuePerHour}</TableCell>
                <TableCell><Badge variant={u.status === 'overbooked' ? 'destructive' : u.status === 'underperforming' ? 'secondary' : 'default'} className="text-[10px]">{u.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
