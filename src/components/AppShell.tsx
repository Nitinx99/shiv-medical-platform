import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  AlertTriangle,
  Truck,
  Users,
  FileText,
  PackagePlus,
  HeartPulse,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  RefreshCw,
} from 'lucide-react';
import { ROLE_ALLOWED_PAGES, ROLE_LABELS, type PageRoute, type UserProfile } from '../types';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({
  user,
  activePage,
  onNavigate,
  onLogout,
  onRefresh,
  refreshing,
  alertCount,
  pendingRxCount,
  darkMode,
  onToggleTheme,
  pharmacyName,
  children,
}: {
  user: UserProfile;
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  alertCount: number;
  pendingRxCount: number;
  darkMode: boolean;
  onToggleTheme: () => void;
  pharmacyName: string;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const allowed = ROLE_ALLOWED_PAGES[user.role] || ROLE_ALLOWED_PAGES.customer;

  const allNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'POS & Billing', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: Pill },
    {
      id: 'alerts',
      label: 'Expiry & Alerts',
      icon: AlertTriangle,
      badge: alertCount > 0 ? alertCount : undefined,
    },
    { id: 'purchases', label: 'Purchases', icon: PackagePlus },
    { id: 'customers', label: 'Customers', icon: Users },
    {
      id: 'prescriptions',
      label: 'Prescriptions',
      icon: FileText,
      badge: pendingRxCount > 0 ? pendingRxCount : undefined,
    },
    { id: 'delivery', label: 'Home Delivery', icon: Truck },
    { id: 'assistant', label: 'Health Assistant', icon: HeartPulse },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];
  const navItems: NavItem[] = allNavItems.filter((item) => allowed.includes(item.id));

  const activeLabel = navItems.find((n) => n.id === activePage)?.label || 'Dashboard';

  const handleSelect = (page: PageRoute) => {
    onNavigate(page);
    setDrawerOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#dcdbe6] dark:border-[#2d2942] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <div className="w-8 h-8 rounded-lg shiv-brand-3d text-white flex items-center justify-center text-xs font-display font-bold">
            SP
          </div>
          <span className="font-display font-bold text-base tracking-tight text-[#171422] dark:text-[#f2f0f8]">
            {pharmacyName || 'Shiv Pharmacy'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#5425a8] text-white'
                  : 'text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] hover:text-[#171422] dark:hover:text-[#f2f0f8]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`text-xs font-mono tabular-nums font-semibold ${
                    isActive
                      ? 'text-white/90'
                      : item.id === 'alerts'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-[#5425a8] dark:text-[#b799ec]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#dcdbe6] dark:border-[#2d2942] shrink-0">
        <div className="px-1">
          <div className="text-sm font-semibold text-[#171422] dark:text-[#f2f0f8] truncate">
            {user.name}
          </div>
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9] truncate mt-0.5">
            {ROLE_LABELS[user.role]}
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#dcdbe6] dark:border-[#2d2942] text-xs font-medium text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] hover:text-[#171422] dark:hover:text-[#f2f0f8] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f5f3fa] dark:bg-[#11101a] text-[#171422] dark:text-[#f2f0f8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-[#191726] border-r border-[#dcdbe6] dark:border-[#2d2942] z-30 no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-[#11101a]/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-[#191726] border-r border-[#dcdbe6] dark:border-[#2d2942] shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-[#191726]/95 backdrop-blur-sm border-b border-[#dcdbe6] dark:border-[#2d2942] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#76728a] dark:text-[#8b86a3] whitespace-nowrap">
                {pharmacyName || 'Shiv Pharmacy'}
              </span>
              <span className="hidden sm:inline text-[#c4c6d0] dark:text-[#453e63]">/</span>
              <span className="font-semibold text-[#171422] dark:text-[#f2f0f8] truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh data"
              aria-label="Refresh workspace data"
              className="p-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {allowed.includes('pos') && activePage !== 'pos' && (
              <button
                type="button"
                onClick={() => onNavigate('pos')}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#5425a8] hover:bg-[#451c8f] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                New Bill
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
