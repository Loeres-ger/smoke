import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LEGAL_UPDATED, isPlaceholder } from '@/lib/legal';

// Shared frame for Impressum, Datenschutz and Cookies.
export default function LegalPage({ title, children }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background pb-28 pt-[calc(env(safe-area-inset-top)_+_1rem)]">
      <article className="mx-auto max-w-2xl px-4">
        <div className="mb-4 flex items-center gap-2">
          <button onClick={() => navigate(-1)} aria-label="Zurück"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        </div>
        <div className="space-y-6 text-[15px] leading-relaxed text-foreground/85 [&_a]:text-primary [&_a]:underline [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_h3]:mb-1 [&_h3]:mt-3 [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-2">
          {children}
        </div>
        <p className="mt-10 text-xs text-muted-foreground">Stand: {LEGAL_UPDATED}</p>
        <LegalLinks className="mt-3" />
      </article>
    </div>
  );
}

export function LegalLinks({ className = '' }) {
  return (
    <nav className={`flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground ${className}`} aria-label="Rechtliches">
      <Link to="/impressum" className="hover:text-foreground hover:underline">Impressum</Link>
      <Link to="/datenschutz" className="hover:text-foreground hover:underline">Datenschutz</Link>
      <Link to="/cookies" className="hover:text-foreground hover:underline">Cookies &amp; Speicher</Link>
    </nav>
  );
}

// Highlights operator details that still need to be filled in.
export function Field({ value }) {
  if (!value) return null;
  return isPlaceholder(value)
    ? <mark className="rounded bg-amber-200 px-1 text-amber-900">{value}</mark>
    : <>{value}</>;
}
