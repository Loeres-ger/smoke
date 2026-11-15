export const FEED_REACTIONS = [
  { type: 'fire', emoji: '🔥', label: 'Feuer' },
  { type: 'laugh', emoji: '😂', label: 'Lacher' },
  { type: 'smoke', emoji: '🚬', label: 'Kippe' },
  { type: 'love', emoji: '❤️', label: 'Herz' },
  { type: 'wow', emoji: '👀', label: 'Gesehen' },
];

export const REACTION_TYPES = FEED_REACTIONS.map((r) => r.type);

export function reactionEmoji(type) {
  return FEED_REACTIONS.find((r) => r.type === type)?.emoji || '🔥';
}