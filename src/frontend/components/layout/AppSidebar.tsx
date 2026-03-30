import {
  LayoutDashboard, Users, Dumbbell, Calendar, IndianRupee,
  Wallet, ShieldAlert, Package, TrendingUp, Sliders,
  ClipboardList, Database
} from 'lucide-react';
import { NavLink } from '@/frontend/components/NavLink';
import { useLocation } from 'react-router-dom';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from '@/frontend/components/ui/sidebar';

const items = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Members', url: '/members', icon: Users },
  { title: 'Trainers', url: '/trainers', icon: Dumbbell },
  { title: 'Classes', url: '/classes', icon: Calendar },
  { title: 'Revenue', url: '/revenue', icon: IndianRupee },
  { title: 'Cash Flow', url: '/cash-flow', icon: Wallet },
  { title: 'Retention', url: '/retention', icon: ShieldAlert },
  { title: 'Packages', url: '/packages', icon: Package },
  { title: 'Upsell Engine', url: '/upsell', icon: TrendingUp },
  { title: 'Growth Simulator', url: '/growth', icon: Sliders },
  { title: 'Audit Log', url: '/audit-log', icon: ClipboardList },
  { title: 'Data Console', url: '/data-console', icon: Database },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 py-4">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                <span className="text-xs font-bold tracking-wider uppercase text-primary">GainVault</span>
              </div>
            )}
            {collapsed && <Dumbbell className="h-5 w-5 text-primary mx-auto" />}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                      activeClassName="bg-sidebar-accent text-primary font-medium"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
