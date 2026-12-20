// The app can live below a sub-path (GitHub Pages serves it at /<repo>/).
// BASE_URL comes from Vite's `base` and always ends with "/".
export const BASE = import.meta.env.BASE_URL;

// "/shop" -> "/smoke/shop" (or "/shop" when served from the root).
export const appUrl = (path = '/') => BASE + path.replace(/^\//, '');
