import { SidebarTrigger } from '@/frontend/components/ui/sidebar';
import { useAuth } from '@/frontend/hooks/useAuth';
import { useUserRole } from '@/frontend/hooks/useSupabaseData';
import { Badge } from '@/frontend/components/ui/badge';
import { LogOut, Users } from 'lucide-react';
import { Button } from '@/frontend/components/ui/button';

export function TopBar() {
  const { user, signOut } = useAuth();
  const { data: roleData } = useUserRole();
  const currentRole = roleData?.role || 'manager';

  return (
    <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">GainVault Andheri</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className="text-xs capitalize">
          {currentRole}
        </Badge>

        <span className="text-xs text-muted-foreground hidden sm:inline truncate max-w-[150px]">
          {user?.email}
        </span>

        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={signOut}>
          <LogOut className="h-3.5 w-3.5" />
        </Button>
      </div>
    </header>
  );
}
