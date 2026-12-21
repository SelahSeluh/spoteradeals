/** Keep a locally hosted first paint; upgrade only when a high-density or large display benefits.
 * The original licensed sources were verified at 3840×2560 and 2560×3840.
 * A failed or slow CDN request never replaces the bundled photo. */
export const INTRO_HD = 'https://images.pexels.com/photos/34399473/pexels-photo-34399473.jpeg?auto=compress&cs=tinysrgb&w=3840';
export const WELCOME_HD = 'https://images.pexels.com/photos/20811234/pexels-photo-20811234.jpeg?auto=compress&cs=tinysrgb&h=3840';
export function upgradeIntroPhoto(target: HTMLImageElement, url: string): () => void {
  if (!window.matchMedia?.('(min-width: 1920px), (min-resolution: 2dppx)').matches) return () => {};
  const candidate = new Image();
  candidate.fetchPriority = 'low';
  candidate.decoding = 'async';
  let cancelled = false;
  candidate.onload = () => { if (!cancelled && target.isConnected && Math.max(candidate.naturalWidth,candidate.naturalHeight)>=3840) target.src = url; };
  candidate.src = url;
  return () => { cancelled = true; candidate.onload = null; };
}
