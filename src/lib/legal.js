// Operator details for Impressum and Datenschutzerklärung. Everything marked
// TODO must be replaced with real data before the app goes public: a German
// Impressum needs the full name and a postal address where you can be served.
export const OPERATOR = {
  name: 'TODO: Vor- und Nachname',
  street: 'TODO: Straße und Hausnummer',
  city: 'TODO: PLZ und Ort',
  country: 'Deutschland',
  email: 'TODO: Kontakt-E-Mail',
  // Optional, e.g. '+49 …'. Leave empty to hide.
  phone: '',
};

export const LEGAL_UPDATED = '5. Dezember 2026';

export const isPlaceholder = (value) => typeof value === 'string' && value.startsWith('TODO');
