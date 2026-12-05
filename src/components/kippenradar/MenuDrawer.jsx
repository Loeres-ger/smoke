import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/api/client';
import { Menu, X, LogOut, Settings, Shield, Trash2, User as UserIcon, AlertTriangle, Users, Trophy, ShoppingBag, Package, Camera } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export default function MenuDrawer() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.auth.isAuthenticated().then((authed) => {
      if (authed) {
        api.auth.me().then(setUser).catch(() => {});
      }
    });
  }, []);

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      window.location.href = '/';
    } catch (e) {
      toast({ title: 'Abmeldung fehlgeschlagen', variant: 'destructive' });
    }
  };

  const handleAdmin = () => {
    setOpen(false);
    navigate('/admin');
  };

  const handleSettings = () => {
    setOpen(false);
    navigate('/settings');
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.entities.User.delete(user.id);
      await api.auth.logout();
      window.location.href = '/';
    } catch (err) {
      toast({ title: 'Löschen fehlgeschlagen', variant: 'destructive' });
      setShowDeleteConfirm(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="pointer-events-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-background/95 text-foreground shadow-lg ring-1 ring-black/5 backdrop-blur transition-transform active:scale-95"
        aria-label="Menü"
      >
        <Menu size={20} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[2000]">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute top-0 left-0 bottom-0 w-72 max-w-[85vw] bg-[#1F2228] kr-slide-left flex flex-col">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-white font-semibold">Menü</h2>
              <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white w-11 h-11 flex items-center justify-center -mr-2">
                <X size={20} />
              </button>
            </div>

            {user ? (
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center shrink-0">
                    <UserIcon size={18} className="text-[#FF8A00]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">{user.full_name || user.email}</p>
                    {user.full_name && <p className="text-white/40 text-xs truncate">{user.email}</p>}
                    {isAdmin && (
                      <span className="inline-block mt-1 text-[10px] uppercase tracking-wide text-[#FF8A00] font-semibold">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 border-b border-white/10">
                <button
                  onClick={() => navigate('/login')}
                  className="w-full py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-medium hover:bg-[#FF9D1A] transition-colors"
                >
                  Anmelden
                </button>
              </div>
            )}

            <div className="p-2 flex-1 overflow-y-auto scrollbar-none">
              {isAdmin && (
                <button
                  onClick={handleAdmin}
                  className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm"
                >
                  <Shield size={18} className="text-[#FF8A00]" />
                  Admin-Bereich
                </button>
              )}
              {user && (
                <>
                  <button onClick={() => { setOpen(false); navigate('/profile'); }} className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm">
                    <UserIcon size={18} className="text-white/50" />
                    Profil
                  </button>
                  <button onClick={() => { setOpen(false); navigate('/feed'); }} className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm">
                    <Camera size={18} className="text-white/50" />
                    Feed
                  </button>
                  <button onClick={() => { setOpen(false); navigate('/friends'); }} className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm">
                    <Users size={18} className="text-white/50" />
                    Freunde
                  </button>
                  <button onClick={() => { setOpen(false); navigate('/leaderboard'); }} className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm">
                    <Trophy size={18} className="text-white/50" />
                    Ranking
                  </button>
                  <button onClick={() => { setOpen(false); navigate('/shop'); }} className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm">
                    <ShoppingBag size={18} className="text-white/50" />
                    Shop
                  </button>
                  <button onClick={() => { setOpen(false); navigate('/inventory'); }} className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm">
                    <Package size={18} className="text-white/50" />
                    Inventar
                  </button>
                </>
              )}
              <button
                onClick={handleSettings}
                className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm"
              >
                <Settings size={18} className="text-white/50" />
                Einstellungen
              </button>
              {user && (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-3 text-white/80 hover:bg-white/5 rounded-lg transition-colors text-sm"
                >
                  <LogOut size={18} className="text-white/50" />
                  Abmelden
                </button>
              )}
              {user && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full flex items-center gap-3 px-3 py-3 text-red-400/80 hover:bg-red-500/10 rounded-lg transition-colors text-sm"
                >
                  <Trash2 size={18} />
                  Konto löschen
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/70" onClick={() => setShowDeleteConfirm(false)} />
          <div className="relative bg-[#1F2228] rounded-xl p-6 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-red-400" />
              </div>
              <h3 className="text-white font-semibold">Konto löschen?</h3>
            </div>
            <p className="text-white/60 text-sm mb-6">
              Diese Aktion kann nicht rückgängig gemacht werden. Bitte wenden Sie sich an den Support, um Ihr Konto dauerhaft zu löschen.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-lg bg-white/5 text-white/80 text-sm hover:bg-white/10 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 rounded-lg bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition-colors"
              >
                Verstanden
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}