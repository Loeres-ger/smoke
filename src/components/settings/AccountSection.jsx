import React, { useState } from 'react';
import { api } from '@/api/client';
import { useAuth } from '@/lib/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { Mail, Trash2, LogOut, ChevronRight, Loader2, AlertTriangle } from 'lucide-react';
import { appUrl } from '@/lib/appUrl';

export default function AccountSection({ user }) {
  const { logout, refreshUser } = useAuth();
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    if (!newEmail || !currentPassword) return;
    setEmailLoading(true);
    try {
      await api.functions.invoke('changeUserEmail', { newEmail, currentPassword });
      await refreshUser();
      setNewEmail('');
      setCurrentPassword('');
      setShowEmailForm(false);
      toast({ title: 'E-Mail-Adresse erfolgreich geändert' });
    } catch (err) {
      toast({ title: err?.response?.data?.error || 'Änderung fehlgeschlagen', variant: 'destructive' });
    } finally {
      setEmailLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    try {
      await api.auth.resetPasswordRequest(user.email);
      toast({ title: 'Ein Link zum Zurücksetzen wurde an deine E-Mail gesendet.' });
    } catch (err) {
      toast({ title: 'Link konnte nicht gesendet werden', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.functions.invoke('deleteUserAccount', {});
      await api.auth.logout();
      window.location.href = appUrl('/');
    } catch (err) {
      toast({ title: 'Löschen fehlgeschlagen', variant: 'destructive' });
      setShowDeleteConfirm(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      window.location.href = appUrl('/');
    } catch (e) {
      toast({ title: 'Abmeldung fehlgeschlagen', variant: 'destructive' });
    }
  };

  return (
    <div>
      <h2 className="text-foreground text-lg font-semibold mb-4">Account</h2>
      <div className="bg-card rounded-2xl border border-border overflow-hidden border border-border">
        {/* Current email */}
        <div className="px-4 py-3 flex items-center gap-3">
          <Mail size={18} className="text-muted-foreground shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-foreground text-sm font-medium truncate">{user?.email}</p>
            <p className="text-muted-foreground text-xs">Aktuelle E-Mail</p>
          </div>
        </div>

        {/* Email change */}
        <div className="border-t border-border">
          {showEmailForm ? (
            <div className="p-4 space-y-3">
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Neue E-Mail-Adresse"
                className="w-full bg-background border border-border text-foreground text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary"
              />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Aktuelles Passwort"
                className="w-full bg-background border border-border text-foreground text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowEmailForm(false)} className="flex-1 py-2.5 rounded-lg bg-muted text-foreground/70 text-sm hover:bg-muted/80 transition-colors">
                  Abbrechen
                </button>
                <button
                  onClick={handleChangeEmail}
                  disabled={emailLoading || !newEmail || !currentPassword}
                  className="flex-1 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  {emailLoading && <Loader2 size={14} className="animate-spin" />}
                  Speichern
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowEmailForm(true)} className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors">
              <span className="text-foreground text-sm">E-Mail-Adresse ändern</span>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Password change */}
        <button onClick={handlePasswordReset} className="w-full px-4 py-3 flex items-center justify-between border-t border-border hover:bg-muted/50 transition-colors">
          <span className="text-foreground text-sm">Passwort ändern</span>
          <ChevronRight size={16} className="text-muted-foreground" />
        </button>

        {/* Logout */}
        <button onClick={handleLogout} className="w-full px-4 py-3 flex items-center gap-3 border-t border-border hover:bg-muted/50 transition-colors">
          <LogOut size={18} className="text-muted-foreground" />
          <span className="text-foreground text-sm">Abmelden</span>
        </button>

        {/* Delete account */}
        <button onClick={() => setShowDeleteConfirm(true)} className="w-full px-4 py-3 flex items-center gap-3 border-t border-border hover:bg-destructive/10 transition-colors">
          <Trash2 size={18} className="text-destructive" />
          <span className="text-destructive text-sm">Account löschen</span>
        </button>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/70" onClick={() => !deleteLoading && setShowDeleteConfirm(false)} />
          <div className="relative bg-card rounded-2xl border border-border p-6 max-w-sm w-full border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-destructive" />
              </div>
              <h3 className="text-foreground font-semibold">Account löschen?</h3>
            </div>
            <p className="text-muted-foreground text-sm mb-6 leading-relaxed select-text">
              Diese Aktion kann nicht rückgängig gemacht werden. Dein Account wird dauerhaft gelöscht. Automaten und Meldungen, die du beigetragen hast, bleiben erhalten.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} disabled={deleteLoading} className="flex-1 py-2.5 rounded-lg bg-muted text-foreground/80 text-sm hover:bg-muted/80 transition-colors">
                Abbrechen
              </button>
              <button onClick={handleDelete} disabled={deleteLoading} className="flex-1 py-2.5 rounded-lg bg-destructive/20 text-destructive text-sm hover:bg-destructive/30 transition-colors flex items-center justify-center gap-2">
                {deleteLoading && <Loader2 size={14} className="animate-spin" />}
                Verstanden
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}