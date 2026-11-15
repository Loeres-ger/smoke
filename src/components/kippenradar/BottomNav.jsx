import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Map as MapIcon, Trophy, ShoppingBag, User, Camera } from 'lucide-react';

export default function BottomNav() {
  const { user } = useAuth();
  const location = useLocation();

  const hidden =
    ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname) ||
    location.pathname.startsWith('/admin');
  if (hidden) return null;

  const tabs = [
    { to: '/', label: 'Karte', icon: MapIcon, end: true },
    { to: '/feed', label: 'Feed', icon: Camera },
    { to: '/leaderboard', label: 'Ranking', icon: Trophy },
    { to: '/shop', label: 'Shop', icon: ShoppingBag },
    { to: '/profile', label: 'Profil', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[999] bg-card/95 backdrop-blur-sm border-t border-border">
      <div className="flex items-center justify-around h-14 pb-[calc(env(safe-area-inset-bottom))]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 flex-1 h-14 min-w-[44px] transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`
              }
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}