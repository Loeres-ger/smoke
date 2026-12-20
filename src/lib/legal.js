// Operator details for Impressum and Datenschutzerklärung. A German Impressum
// needs the full name and a postal address where the operator can be served.
// Values starting with "TODO" are highlighted on the pages until filled in.
export const OPERATOR = {
  name: 'Elias Zarga',
  street: 'Lenauweg 8',
  city: '71642 Ludwigsburg',
  country: 'Deutschland',
  email: 'zarga.elias@gmail.com',
  // Optional, e.g. '+49 …'. Leave empty to hide.
  phone: '',
};

export const LEGAL_UPDATED = '20. Dezember 2026';

export const isPlaceholder = (value) => typeof value === 'string' && value.startsWith('TODO');
