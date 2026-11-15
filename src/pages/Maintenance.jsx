import React from 'react';
import { Wrench } from 'lucide-react';

export default function Maintenance({ message }) {
  return (
    <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-primary/15 rounded-full flex items-center justify-center mx-auto mb-6">
          <Wrench size={28} className="text-primary" />
        </div>
        <h1 className="text-foreground text-xl font-semibold mb-3">
          {message || 'RauchRadar ist momentan nicht verfügbar'}
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed select-text">
          Wir führen gerade Wartungsarbeiten durch. Bitte versuche es später erneut.
        </p>
      </div>
    </div>
  );
}