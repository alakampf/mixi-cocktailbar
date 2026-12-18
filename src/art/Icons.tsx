import type { SVGProps } from 'react';

// Kleine Symbole für Knöpfe. Gleiche runde Linien wie die Illustrationen.

type P = { size?: number } & SVGProps<SVGSVGElement>;

function I({ size = 28, children, ...rest }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {children}
    </svg>
  );
}

export const IconBack = (p: P) => (<I {...p}><path d="M14.5 5.5L8 12l6.5 6.5" /></I>);
export const IconNext = (p: P) => (<I {...p}><path d="M9.5 5.5L16 12l-6.5 6.5" /></I>);
export const IconClose = (p: P) => (<I {...p}><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></I>);
export const IconCheck = (p: P) => (<I {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></I>);
export const IconPlus = (p: P) => (<I {...p}><path d="M12 5.5v13M5.5 12h13" /></I>);
export const IconMinus = (p: P) => (<I {...p}><path d="M5.5 12h13" /></I>);
export const IconSpeaker = (p: P) => (<I {...p}><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" /><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11" /></I>);
export const IconMute = (p: P) => (<I {...p}><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></I>);
export const IconHeart = ({ filled, ...p }: P & { filled?: boolean }) => (<I {...p}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z" fill={filled ? 'currentColor' : 'none'} /></I>);
export const IconStar = ({ filled, ...p }: P & { filled?: boolean }) => (<I {...p}><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.700L12 16.6 6.9 19.300l1-5.7-4.1-4 5.7-.8L12 3.600z" fill={filled ? 'currentColor' : 'none'} /></I>);
export const IconMic = (p: P) => (<I {...p}><rect x="9" y="3.5" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.5 11.500a6.5 6.5 0 0013 0M12 18v3" /></I>);
export const IconPencil = (p: P) => (<I {...p}><path d="M4.5 19.500l1-4.500L16 4.500l3.5 3.500L9 18.500l-4.5 1z" /><path d="M13.5 7l3.5 3.5" /></I>);
export const IconCamera = (p: P) => (<I {...p}><path d="M4 8.500h3.200l1.6-2.500h6.400l1.6 2.500H20a1 1 0 011 1v8.500a1 1 0 01-1 1H4a1 1 0 01-1-1V9.500a1 1 0 011-1z" /><circle cx="12" cy="13.5" r="3.3" /></I>);
export const IconPrint = (p: P) => (<I {...p}><path d="M7 8.500V4h10v4.500M7 17.500H4.500v-7.500a1.5 1.5 0 011.5-1.500h12a1.5 1.5 0 011.5 1.500v7.500H17" /><path d="M7 14.500h10V20H7z" /></I>);
export const IconGear = (p: P) => (<I {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3.500v2.300M12 18.200v2.300M3.5 12h2.300M18.2 12h2.300M6 6l1.6 1.600M16.4 16.400L18 18M18 6l-1.6 1.600M7.6 16.400L6 18" /></I>);
export const IconTrash = (p: P) => (<I {...p}><path d="M5 7.500h14M9.5 7.500V5h5v2.500M7 7.500l.8 11.500h8.400L17 7.500M10.5 11v5M13.5 11v5" /></I>);
export const IconRefresh = (p: P) => (<I {...p}><path d="M19 12a7 7 0 01-12.3 4.600M5 12a7 7 0 0112.3-4.6" /><path d="M17.5 3.500v4h-4M6.5 20.500v-4h4" /></I>);
export const IconPlay = (p: P) => (<I {...p}><path d="M8 5.500v13l11-6.500L8 5.500z" fill="currentColor" /></I>);
export const IconGift = (p: P) => (<I {...p}><path d="M4.5 11h15v9h-15zM3.5 7.500h17V11h-17zM12 7.500V20" /><path d="M12 7.500C10 4 6.5 4.5 7.5 6.500c.5 1 2.5 1 4.5 1zM12 7.500c2-3.5 5.5-3 4.5-1-.5 1-2.5 1-4.5 1z" /></I>);
export const IconHome = (p: P) => (<I {...p}><path d="M4 11.500L12 4.500l8 7M6.5 10v9.500h11V10" /></I>);
export const IconMedal = (p: P) => (<I {...p}><circle cx="12" cy="9.5" r="5.5" /><path d="M8.5 14l-1.5 6.5 5-2.5 5 2.5-1.5-6.5" /></I>);
export const IconBook = (p: P) => (<I {...p}><path d="M5 4.500h11a3 3 0 013 3v12H8a3 3 0 01-3-3v-12z" /><path d="M5 16.500a3 3 0 013-3h11" /></I>);
export const IconLock = (p: P) => (<I {...p}><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" /><path d="M8.5 10.500V8a3.5 3.5 0 017 0v2.5" /></I>);
export const IconMenu = (p: P) => (<I {...p}><path d="M6 4.500h12v15H6z" /><path d="M9 9h6M9 12.500h6M9 16h3.5" /></I>);
