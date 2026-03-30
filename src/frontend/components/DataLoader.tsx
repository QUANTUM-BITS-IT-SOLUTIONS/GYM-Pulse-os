import { Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/frontend/components/ui/button';

interface DataLoaderProps {
  isLoading: boolean;
  isError: boolean;
  retry: () => void;
  children: React.ReactNode;
}

export default function DataLoader({ isLoading, isError, retry, children }: DataLoaderProps) {
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Failed to load data. Network may be unstable.</p>
        <Button variant="outline" size="sm" onClick={retry}>
          <RefreshCw className="h-4 w-4 mr-1" /> Retry
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
