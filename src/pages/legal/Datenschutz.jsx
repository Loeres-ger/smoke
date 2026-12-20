import React from 'react';
import { Link } from 'react-router-dom';
import LegalPage, { Field } from '@/components/legal/LegalPage';
import { OPERATOR } from '@/lib/legal';

export default function Datenschutz() {
  return (
    <LegalPage title="Datenschutzerklärung">
      <section>
        <p>
          Diese Erklärung beschreibt, welche personenbezogenen Daten Smoke verarbeitet, wozu und auf welcher
          Rechtsgrundlage. Smoke verwendet keine Werbung, kein Tracking und keine Analyse-Tools.
        </p>
      </section>

      <section>
        <h2>1. Verantwortlicher</h2>
        <p>
          <Field value={OPERATOR.name} />, <Field value={OPERATOR.street} />, <Field value={OPERATOR.city} /><br />
          E-Mail: <Field value={OPERATOR.email} />
        </p>
      </section>

      <section>
        <h2>2. Aufruf der App (Hosting)</h2>
        <p>
          Die App wird über GitHub Pages ausgeliefert, einen Dienst der GitHub, Inc. (San Francisco, USA). Beim Aufruf
          verarbeitet GitHub technisch notwendige Zugriffsdaten: IP-Adresse, Zeitpunkt, aufgerufene Datei,
          Browser-Kennung. Das ist nötig, um die App auszuliefern und vor Missbrauch zu schützen (Art. 6 Abs. 1 lit. f
          DSGVO). GitHub setzt dabei keine Cookies. Übermittlungen in die USA stützen sich auf das EU-US Data Privacy
          Framework. Näheres steht in der{' '}
          <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">Datenschutzerklärung von GitHub</a>.
        </p>
      </section>

      <section>
        <h2>3. Konto und Datenbank (Supabase)</h2>
        <p>
          Konten, Profile und alle App-Inhalte werden bei Supabase, Inc. gespeichert, auf Servern in Frankfurt am Main
          (EU). Mit Supabase besteht ein Vertrag zur Auftragsverarbeitung einschließlich EU-Standardvertragsklauseln.
        </p>
        <h3>Registrierung und Anmeldung</h3>
        <p>
          Wir speichern deine E-Mail-Adresse und dein Passwort (nur verschlüsselt als Hash). Beides brauchen wir, um
          dein Konto bereitzustellen (Art. 6 Abs. 1 lit. b DSGVO). Deine E-Mail-Adresse ist für andere Nutzer nicht
          sichtbar.
        </p>
        <h3>Profil und Spiel</h3>
        <p>
          Öffentlich sichtbar sind dein Benutzername, deine Punkte, dein Rang, dein getragener Titel und, falls du sie
          angibst, Stadt, Region und Kurzbeschreibung. Im Profil kannst du dein Profil verbergen; dann erscheinst du
          nicht im Ranking. Kippenstummel, gezogene Titel und Tauschangebote werden zu deinem Konto gespeichert.
        </p>
        <h3>Gemeldete Automaten und Läden</h3>
        <p>
          Wenn du einen Automaten meldest, speichern wir Standort, Angaben zum Automaten und das Foto. Diese Daten sind
          für alle sichtbar und gehören zur gemeinsamen Karte. Lade bitte keine Fotos hoch, auf denen Personen oder
          Kennzeichen erkennbar sind. Meldungen zu Läden (z. B. „kein Tabak“) speichern wir ebenfalls.
        </p>
        <h3>Freunde und Feed</h3>
        <p>
          Freundschaften, Beiträge, Fotos, Kommentare und Reaktionen im Feed sind nur für dich und deine Freunde
          sichtbar. Feed-Fotos liegen in einem geschützten Speicher und werden nur über zeitlich begrenzte Links
          angezeigt. Fügst du einem Beitrag deinen Standort hinzu, wird er mit dem Beitrag gespeichert.
        </p>
      </section>

      <section>
        <h2>4. Standort</h2>
        <p>
          Die App fragt deinen Standort über deinen Browser ab, aber nur mit deiner Erlaubnis. Er wird genutzt, um die
          Karte auszurichten und Automaten und Läden in der Nähe zu suchen. Dafür schicken wir die Koordinaten an
          unseren Server; dort werden sie nicht deinem Konto zugeordnet und nicht gespeichert. Dauerhaft gespeichert
          wird ein Standort nur, wenn du selbst einen Automaten meldest oder einem Feed-Beitrag einen Ort hinzufügst
          (Art. 6 Abs. 1 lit. a und b DSGVO). Die Erlaubnis kannst du jederzeit in deinem Browser zurücknehmen.
        </p>
      </section>

      <section>
        <h2>5. Karten, Suche und Routen</h2>
        <ul>
          <li>
            <b>Kartenbilder:</b> Die Karte wird von OpenFreeMap (openfreemap.org) geladen. Dabei erhält OpenFreeMap
            deine IP-Adresse und den sichtbaren Kartenausschnitt.
          </li>
          <li>
            <b>Ortssuche:</b> Suchbegriffe aus dem Suchfeld gehen zusammen mit deiner IP-Adresse an den Dienst
            Nominatim der OpenStreetMap Foundation (Vereinigtes Königreich, für das ein Angemessenheitsbeschluss der
            EU besteht).
          </li>
          <li>
            <b>Automaten und Läden:</b> Diese Daten fragt unser Server bei öffentlichen OpenStreetMap-Servern
            (Overpass) ab. Dabei wird nur ein ungefährer Kartenausschnitt übermittelt, nicht deine IP-Adresse.
          </li>
          <li>
            <b>Route öffnen:</b> Erst wenn du auf „Route öffnen“ tippst, wird Google Maps (Google Ireland Limited)
            mit dem Ziel geöffnet. Für die Verarbeitung dort gilt die Datenschutzerklärung von Google.
          </li>
        </ul>
        <p>
          Rechtsgrundlage ist unser berechtigtes Interesse an einer funktionierenden Karte (Art. 6 Abs. 1 lit. f DSGVO).
        </p>
      </section>

      <section>
        <h2>6. Cookies und Speicher im Browser</h2>
        <p>
          Smoke setzt keine Cookies. Im Speicher deines Browsers (Local Storage) liegen nur deine Anmeldung, deine
          Design-Einstellung und ob du den Speicher-Hinweis gesehen hast. Das ist für die App technisch notwendig
          (§ 25 Abs. 2 Nr. 2 TDDDG) und braucht keine Einwilligung. Details:{' '}
          <Link to="/cookies">Cookies &amp; Speicher</Link>.
        </p>
      </section>

      <section>
        <h2>7. Speicherdauer und Löschung</h2>
        <p>
          Wir speichern deine Daten, solange dein Konto besteht. In den Einstellungen kannst du dein Konto jederzeit
          löschen. Dabei löschen wir dein Konto, Profil, deine Titel, Feed-Beiträge mit Fotos, Kommentare, Reaktionen,
          Freundschaften, Tauschangebote und deinen Punkteverlauf. Von dir gemeldete Automaten und Laden-Meldungen
          bleiben als Teil der gemeinsamen Karte erhalten, können dann aber keiner Person mehr zugeordnet werden.
        </p>
      </section>

      <section>
        <h2>8. Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der
          Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage
          berechtigter Interessen (Art. 21). Eine Einwilligung kannst du jederzeit für die Zukunft widerrufen. Schreib
          uns dazu an <Field value={OPERATOR.email} />. Außerdem kannst du dich bei einer
          Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO).
        </p>
      </section>

      <section>
        <h2>9. Sicherheit</h2>
        <p>
          Die Verbindung zur App ist per HTTPS verschlüsselt. Zugriffe auf die Datenbank sind durch Regeln abgesichert,
          sodass jede Person nur sehen kann, was für sie bestimmt ist.
        </p>
      </section>
    </LegalPage>
  );
}
