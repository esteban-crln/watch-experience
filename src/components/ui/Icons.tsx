/** Petites icônes SVG du site (aucune dépendance). */
const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const IconArrowLeft = () => (<svg {...base}><path d="M19 12H5M11 18l-6-6 6-6" /></svg>);
export const IconArrowRight = () => (<svg {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconCompare = () => (<svg {...base}><rect x="3" y="5" width="7" height="14" rx="3.5" /><rect x="14" y="5" width="7" height="14" rx="3.5" /></svg>);
export const IconExternal = () => (<svg {...base}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>);
export const IconMenu = () => (<svg {...base}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconClose = () => (<svg {...base}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconPlay = () => (<svg {...base}><path d="M7 5l12 7-12 7z" /></svg>);
export const IconKeyboard = () => (<svg {...base}><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" /></svg>);
