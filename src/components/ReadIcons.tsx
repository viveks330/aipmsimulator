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

export const EconomicsReadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="10" y="8" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
    <rect x="14" y="12" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M18 32 l4 -4 l4 3 l6 -8" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="34" cy="34" r="5" stroke="hsl(var(--primary))" strokeWidth="1.8" fill="hsl(var(--background))" />
    <path d="M34 31.5v5 M32.5 32.5c0-.6.7-1 1.5-1s1.5.4 1.5 1-.7.9-1.5.9-1.5.3-1.5.9.7 1 1.5 1 1.5-.4 1.5-1" stroke="hsl(var(--primary))" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SafetyReadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="10" y="8" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
    <rect x="14" y="12" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <line x1="18" y1="20" x2="30" y2="20" stroke="currentColor" strokeWidth="1.4" />
    <line x1="18" y1="24" x2="26" y2="24" stroke="currentColor" strokeWidth="1.4" />
    <path d="M34 26 l6 2 v5 c0 4 -3 6.5 -6 8 c-3 -1.5 -6 -4 -6 -8 v-5 z" stroke="hsl(var(--warning))" strokeWidth="1.6" fill="hsl(var(--background))" strokeLinejoin="round" />
    <line x1="34" y1="30" x2="34" y2="34" stroke="hsl(var(--warning))" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="34" cy="37" r="0.9" fill="hsl(var(--warning))" />
  </svg>
);

export const AdoptionReadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="10" y="8" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
    <rect x="14" y="12" width="22" height="28" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <line x1="18" y1="20" x2="30" y2="20" stroke="currentColor" strokeWidth="1.4" />
    <line x1="18" y1="24" x2="28" y2="24" stroke="currentColor" strokeWidth="1.4" />
    <path d="M28 30 h14 l-5 6 v5 l-4 -1.5 v-3.5 z" stroke="hsl(var(--primary))" strokeWidth="1.6" fill="hsl(var(--background))" strokeLinejoin="round" />
    <circle cx="34" cy="43" r="1.2" fill="hsl(var(--primary))" />
  </svg>
);
