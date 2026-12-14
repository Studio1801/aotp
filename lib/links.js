// Paths live here so the same components can run in a static preview build.
const base = process.env.NEXT_PUBLIC_ASSET_BASE || '';
export const asset = (p) => `${base}${p}`;
export const BOARD_HREF = process.env.NEXT_PUBLIC_BOARD_HREF || '/board';
export const HOME_HREF = process.env.NEXT_PUBLIC_HOME_HREF ?? '/';
