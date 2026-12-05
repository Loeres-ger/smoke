// Server-side shared gamification logic — imported by backend functions

export const POINT_VALUES = {
  NEW_MACHINE: 100,
  PHOTO_BONUS: 50,
  CONFIRM_MACHINE: 20,
  REPORT_MACHINE: 30,
};

export const COIN_VALUES = {
  NEW_MACHINE: 10,
  CONFIRM_MACHINE: 2,
  REPORT_MACHINE: 3,
};

export const DEFAULT_RANKS = [
  { name: "Anfänger", min_points: 0, icon: "🚬", sort_order: 0 },
  { name: "Kippen-Sucher", min_points: 200, icon: "🚬", sort_order: 1 },
  { name: "Automaten-Spürnase", min_points: 500, icon: "🚬", sort_order: 2 },
  { name: "Rauch-Scout", min_points: 1000, icon: "🚬", sort_order: 3 },
  { name: "Kippen-Profi", min_points: 2000, icon: "🚬", sort_order: 4 },
  { name: "Automaten-Meister", min_points: 5000, icon: "🚬", sort_order: 5 },
  { name: "Rauch-Legende", min_points: 10000, icon: "🚬", sort_order: 6 },
];

export const BLOCKED_WORDS = [
  "admin", "moderator", "support", "fuck", "shit", "ass", "dick", "nigger", "nazi",
  "hitler", "cunt", "whore", "slut", "retard", "faggot", "neger", "fick", "arsch",
  "hure", "schlampe", "idiot", "verdammt", "scheisse", "pisser",
];

// Staff names an admin may take exactly as written (e.g. "Admin"); for everyone
// else they stay blocked through BLOCKED_WORDS.
const STAFF_NAMES = ["admin", "moderator", "support"];

export function isUsernameValid(username, { isAdmin = false } = {}) {
  if (!username || typeof username !== "string") return { valid: false, error: "Benutzername erforderlich." };
  const trimmed = username.trim();
  if (trimmed.length < 3) return { valid: false, error: "Mindestens 3 Zeichen." };
  if (trimmed.length > 20) return { valid: false, error: "Maximal 20 Zeichen." };
  if (!/^[a-zA-Z0-9_äöüÄÖÜß.-]+$/.test(trimmed)) return { valid: false, error: "Nur Buchstaben, Zahlen, _ und - erlaubt." };
  const lower = trimmed.toLowerCase();
  if (isAdmin && STAFF_NAMES.includes(lower)) return { valid: true, normalized: trimmed };
  for (const word of BLOCKED_WORDS) {
    if (lower.includes(word)) return { valid: false, error: "Dieser Benutzername ist nicht erlaubt." };
  }
  return { valid: true, normalized: trimmed };
}

export function getRankForPoints(points, ranks) {
  if (!ranks || ranks.length === 0) return { current: null, next: null };
  const sorted = [...ranks]
    .filter((r) => r.active !== false)
    .sort((a, b) => (a.min_points || 0) - (b.min_points || 0));
  let currentRank = sorted[0];
  let nextRank = null;
  for (let i = 0; i < sorted.length; i++) {
    if (points >= (sorted[i].min_points || 0)) {
      currentRank = sorted[i];
      nextRank = sorted[i + 1] || null;
    }
  }
  return { current: currentRank, next: nextRank };
}