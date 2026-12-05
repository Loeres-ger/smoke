import React, { useState } from 'react';
import { api } from '@/api/client';
import { Loader2 } from 'lucide-react';

export default function UsernameSetup({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.functions.invoke('setUsername', { username });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Fehler beim Speichern.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4">
      <div className="bg-card rounded-2xl border border-border p-6 max-w-md mx-auto">
        <h2 className="text-foreground text-lg font-bold mb-2">Willkommen!</h2>
        <p className="text-muted-foreground text-sm mb-4 select-text">
          Wähle einen Benutzernamen, um deine Reise zu beginnen. Er ist öffentlich sichtbar.
        </p>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Benutzername"
          maxLength={20}
          className="w-full bg-background text-foreground px-4 py-3 rounded-lg mb-3 focus:outline-none border border-border"
        />
        {error && <p className="text-red-600 dark:text-red-400 text-sm mb-3 select-text">{error}</p>}
        <button
          onClick={handleSubmit}
          disabled={loading || username.trim().length < 3}
          className="w-full bg-primary text-primary-foreground py-3 rounded-full font-medium disabled:opacity-40 flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
        >
          {loading && <Loader2 size={18} className="animate-spin" />}
          Bestätigen
        </button>
      </div>
    </div>
  );
}