import React from 'react';
import LegalPage, { Field } from '@/components/legal/LegalPage';
import { OPERATOR } from '@/lib/legal';

export default function Impressum() {
  return (
    <LegalPage title="Impressum">
      <section>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          <Field value={OPERATOR.name} /><br />
          <Field value={OPERATOR.street} /><br />
          <Field value={OPERATOR.city} /><br />
          {OPERATOR.country}
        </p>
      </section>

      <section>
        <h2>Kontakt</h2>
        <p>
          E-Mail: <Field value={OPERATOR.email} />
          {OPERATOR.phone && <><br />Telefon: <Field value={OPERATOR.phone} /></>}
        </p>
      </section>

      <section>
        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p><Field value={OPERATOR.name} />, Anschrift wie oben.</p>
      </section>

      <section>
        <h2>Nutzerinhalte</h2>
        <p>
          Gemeldete Automaten, Fotos, Feed-Beiträge und Kommentare stammen von Nutzerinnen und Nutzern. Für fremde
          Inhalte sind wir nach §§ 7 bis 10 DDG erst verantwortlich, wenn wir von einem Rechtsverstoß Kenntnis
          erhalten. Hinweise auf rechtswidrige Inhalte bitte an die oben genannte E-Mail-Adresse; wir entfernen sie
          dann umgehend.
        </p>
      </section>

      <section>
        <h2>Kartendaten</h2>
        <p>
          Kartendaten © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap-Mitwirkende</a>,
          bereitgestellt über <a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> und
          OpenMapTiles, lizenziert unter der Open Database License (ODbL).
        </p>
      </section>

      <section>
        <h2>Jugendschutz</h2>
        <p>
          Smoke richtet sich ausschließlich an Erwachsene ab 18 Jahren. Die App verkauft keine Tabakwaren und wirbt
          nicht für bestimmte Marken; sie zeigt lediglich, wo Verkaufsstellen zu finden sind. Rauchen gefährdet die
          Gesundheit.
        </p>
      </section>

      <section>
        <h2>Streitbeilegung</h2>
        <p>
          Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
          Verbraucherschlichtungsstelle teilzunehmen.
        </p>
      </section>
    </LegalPage>
  );
}
