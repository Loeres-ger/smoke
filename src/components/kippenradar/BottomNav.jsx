import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { motion } from 'framer-motion';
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
    <nav className="fixed inset-x-0 bottom-0 z-[999] px-3 pb-[calc(env(safe-area-inset-bottom)_+_0.75rem)] md:hidden">
      <div className="mx-auto flex h-16 max-w-md items-center rounded-full border border-border bg-background/90 px-1.5 shadow-xl shadow-black/10 backdrop-blur-md">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `relative flex h-[52px] min-w-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-primary/15"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon size={20} strokeWidth={isActive ? 2.4 : 2} className="relative" />
                  <span className="relative text-[10px] font-semibold">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
