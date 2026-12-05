import React from 'react';
import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { SUPABASE_STORAGE_KEY } from '@/api/client';

// Everything Smoke keeps in the browser. Keep this list in sync with the code.
const ENTRIES = [
  { key: SUPABASE_STORAGE_KEY, purpose: 'Hält dich angemeldet (Anmelde-Sitzung von Supabase).', duration: 'Bis du dich abmeldest' },
  { key: 'kr-theme', purpose: 'Merkt sich, ob die App hell, dunkel oder wie dein System aussieht.', duration: 'Dauerhaft, bis du sie löschst' },
  { key: 'kr-storage-notice', purpose: 'Merkt sich, dass du diesen Hinweis gesehen hast.', duration: 'Dauerhaft, bis du sie löschst' },
];

export default function Cookies() {
  return (
    <LegalPage title="Cookies & Speicher">
      <section>
        <p>
          <b>Smoke setzt keine Cookies</b> und nutzt keine Werbe-, Tracking- oder Analyse-Dienste. Damit die App
          funktioniert, legt sie nur ein paar Einträge im Speicher deines Browsers ab (Local Storage). Diese sind
          technisch notwendig (§ 25 Abs. 2 Nr. 2 TDDDG), deshalb fragen wir nicht nach einer Einwilligung.
        </p>
      </section>

      <section>
        <h2>Was gespeichert wird</h2>
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-3 py-2">Eintrag</th><th className="px-3 py-2">Zweck</th><th className="px-3 py-2">Dauer</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ENTRIES.map((e) => (
                <tr key={e.key}>
                  <td className="px-3 py-2 font-mono text-xs">{e.key}</td>
                  <td className="px-3 py-2">{e.purpose}</td>
                  <td className="px-3 py-2 text-muted-foreground">{e.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Löschen</h2>
        <p>
          Abmelden entfernt die Anmelde-Sitzung. Alle Einträge kannst du jederzeit über die Website-Daten in deinem
          Browser löschen. Mehr dazu in der <Link to="/datenschutz">Datenschutzerklärung</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
