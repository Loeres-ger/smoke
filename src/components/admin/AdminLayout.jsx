import React, { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import {
  LayoutDashboard,
  Cigarette,
  Flag,
  Upload,
  Users,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  Award,
  ShoppingBag,
  Receipt,
} from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, active: true, end: true },
  { to: '/admin/machines', label: 'Automaten', icon: Cigarette, active: true },
  { to: '/admin/users', label: 'Nutzer', icon: Users, active: true },
  { to: '/admin/ranks', label: 'Ränge', icon: Award, active: true },
  { to: '/admin/shop-items', label: 'Shop', icon: ShoppingBag, active: true },
  { to: '/admin/transactions', label: 'Transaktionen', icon: Receipt, active: true },
  { to: null, label: 'Meldungen', icon: Flag, active: false },
  { to: null, label: 'Datenimport', icon: Upload, active: false },
  { to: null, label: 'Statistiken', icon: BarChart3, active: false },
  { to: '/admin/settings', label: 'Einstellungen', icon: Settings, active: true },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => logout();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-50 w-64 h-screen bg-muted border-r border-border/60 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-border/60">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
              <ShieldCheck size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-foreground text-sm font-semibold leading-tight">KippenRadar</p>
              <p className="text-muted-foreground text-[11px] leading-tight">Admin</p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.active && item.to) {
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            }
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground/70 cursor-not-allowed select-none"
                title="In einer späteren Phase verfügbar"
              >
                <Icon size={18} />
                {item.label}
              </div>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-border/60">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground/70 text-xs font-medium">
              {(user?.full_name || user?.email || 'A')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-foreground text-xs font-medium truncate">{user?.full_name || 'Admin'}</p>
              <p className="text-muted-foreground text-[11px] truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            <LogOut size={18} /> Abmelden
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between h-[calc(3.5rem_+_env(safe-area-inset-top))] px-4 border-b border-border bg-muted pt-[env(safe-area-inset-top)]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-foreground/70 hover:text-foreground"
          >
            <Menu size={22} />
          </button>
          <span className="text-foreground text-sm font-semibold">Admin</span>
          <div className="w-6" />
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}