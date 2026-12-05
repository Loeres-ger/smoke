import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, LogIn, UserPlus } from 'lucide-react';

export default function LoginGate({ onClose }) {
  const navigate = useNavigate();

  return (
    <div className="absolute inset-0 z-[1002] bg-background flex flex-col items-center justify-center p-6">
      <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground w-11 h-11 flex items-center justify-center">
        <X size={20} />
      </button>
      <div className="text-center max-w-xs">
        <div className="w-14 h-14 bg-primary/15 rounded-full flex items-center justify-center mx-auto mb-4">
          <LogIn size={26} className="text-primary" />
        </div>
        <h2 className="text-foreground text-lg font-semibold mb-2">Anmeldung erforderlich</h2>
        <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
          Um Automaten hinzuzufügen und zu melden, melde dich bitte an oder erstelle ein Konto.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="w-full bg-primary text-primary-foreground py-3 rounded-full font-medium flex items-center justify-center gap-2 mb-2 hover:bg-primary/90 transition-colors"
        >
          <LogIn size={18} /> Anmelden
        </button>
        <button
          onClick={() => navigate('/register')}
          className="w-full bg-muted/60 text-foreground/80 py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-muted transition-colors"
        >
          <UserPlus size={18} /> Registrieren
        </button>
      </div>
    </div>
  );
}