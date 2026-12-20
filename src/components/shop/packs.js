import { appUrl } from '@/lib/appUrl';

// Rendered pack artwork (tools/render_packs.py) per pack colour.
const ARTWORK = {
  blue: 'light-blue',
  purple: 'menthol-royal',
  gold: 'golden-filter',
  rainbow: 'golden-filter',
};

export function packImages(color) {
  const key = ARTWORK[color] || ARTWORK.blue;
  return { closed: appUrl(`/packs/${key}-closed.png`), open: appUrl(`/packs/${key}-open.png`) };
}

// Glow behind each pack in the shop and during opening.
export const PACK_GLOW = {
  blue: 'rgba(59,130,246,0.45)',
  purple: 'rgba(168,85,247,0.45)',
  gold: 'rgba(245,158,11,0.5)',
  rainbow: 'rgba(245,158,11,0.5)',
};
