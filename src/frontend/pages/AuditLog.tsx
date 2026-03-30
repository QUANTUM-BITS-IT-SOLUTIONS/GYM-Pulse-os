import { useState } from 'react';
import { useAuditEntries } from '@/frontend/hooks/useSupabaseData';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/frontend/components/ui/table';
import { Badge } from '@/frontend/components/ui/badge';
import { Input } from '@/frontend/components/ui/input';
import { Button } from '@/frontend/components/ui/button';
import { Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

const PAGE_SIZE = 20;

export default function AuditLog() {
  const { data: entries = [], isLoading } = useAuditEntries();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const filtered = entries
    .filter(e => !search || e.action.includes(search) || e.details.toLowerCase().includes(search.toLowerCase()) || e.entityType.includes(search))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const actionColor = (action: string) => {
    if (action.includes('payment')) return 'default' as const;
    if (action.includes('retention')) return 'destructive' as const;
    return 'secondary' as const;
  };

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Audit Log</h1>
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Filter by action or entity..." value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} className="pl-9 h-9 bg-secondary border-border" />
        </div>
        <span className="text-xs text-muted-foreground">{filtered.length} entries</span>
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead className="text-xs">Timestamp</TableHead><TableHead className="text-xs">Action</TableHead><TableHead className="text-xs hidden sm:table-cell">Entity</TableHead><TableHead className="text-xs">Details</TableHead></TableRow></TableHeader>
          <TableBody>
            {pageData.map(e => (
              <TableRow key={e.id}>
                <TableCell className="text-xs text-muted-foreground">{new Date(e.timestamp).toLocaleString()}</TableCell>
                <TableCell><Badge variant={actionColor(e.action)} className="text-[10px]">{e.action}</Badge></TableCell>
                <TableCell className="text-xs capitalize hidden sm:table-cell">{e.entityType}</TableCell>
                <TableCell className="text-xs">{e.details}</TableCell>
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
    </div>
  );
}
