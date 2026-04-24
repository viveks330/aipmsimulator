import { SVGProps } from "react";

export const RagReadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="10" y="8" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
    <rect x="14" y="12" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <line x1="18" y1="20" x2="32" y2="20" stroke="currentColor" strokeWidth="1.4" />
    <line x1="18" y1="25" x2="32" y2="25" stroke="currentColor" strokeWidth="1.4" />
    <line x1="18" y1="30" x2="28" y2="30" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="34" cy="34" r="5" stroke="hsl(var(--primary))" strokeWidth="1.8" fill="hsl(var(--background))" />
    <line x1="38" y1="38" x2="42" y2="42" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const EvalsReadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="10" y="8" width="28" height="32" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M16 16 l2 2 l4 -4" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="24" y1="16" x2="34" y2="16" stroke="currentColor" strokeWidth="1.4" />
    <path d="M16 24 l2 2 l4 -4" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="24" y1="24" x2="34" y2="24" stroke="currentColor" strokeWidth="1.4" />
    <path d="M16 31 l5 5 M21 31 l-5 5" stroke="hsl(var(--destructive))" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="24" y1="33" x2="34" y2="33" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const DiscoveryReadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <path d="M24 10 c-5 0 -9 4 -9 9 c0 3 1.5 5.5 4 7 v3 h10 v-3 c2.5 -1.5 4 -4 4 -7 c0 -5 -4 -9 -9 -9 z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <line x1="20" y1="33" x2="28" y2="33" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="21" y1="36" x2="27" y2="36" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="34" cy="32" r="5" stroke="hsl(var(--primary))" strokeWidth="1.8" fill="hsl(var(--background))" />
    <line x1="38" y1="36" x2="42" y2="40" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
