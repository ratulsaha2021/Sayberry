/** Adding the website to the home screen. No imports, so the tests can load it. */

/** Chrome may offer to install before the app has started, so the page itself keeps the offer. */
export const KEEP_OFFER = "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.installOffer=e;dispatchEvent(new Event('installoffer'))});addEventListener('appinstalled',function(){window.installOffer=null;window.installed=true;dispatchEvent(new Event('installoffer'))})";

/** `ask`: the browser can do it in one tap. The others need a few words. */
export type Way = 'none' | 'ask' | 'iphone' | 'android' | 'inside';
export function installWay(x: { ua: string; touch: boolean; installed: boolean; offer: boolean }): Way {
  if (x.installed) return 'none';
  if (x.offer) return 'ask';
  // The small browsers inside other apps cannot install anything.
  if (/LinkedInApp|FBAN|FBAV|FB_IAB|Instagram|Android.*; wv\)/.test(x.ua)) return 'inside';
  // An iPad says it is a Mac, but Macs have no touch screen.
  if (/iPhone|iPad|iPod/.test(x.ua) || (/Macintosh/.test(x.ua) && x.touch)) return 'iphone';
  return /Android/.test(x.ua) ? 'android' : 'none';
}
export const STEPS: Record<'iphone' | 'android' | 'inside', string> = {
  iphone: 'Tap Share (it may be behind •••), then “Add to Home Screen”.',
  android: 'Open your browser’s menu, then tap “Install” or “Add to Home screen”.',
  inside: 'First open sayberry.vercel.app in Chrome or Safari. The microphone works best there too.',
};
