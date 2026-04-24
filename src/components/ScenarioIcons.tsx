import { SVGProps } from "react";

export const RagIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="9" y="6" width="24" height="32" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M14 14h14M14 19h14M14 24h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="34" cy="34" r="9" fill="hsl(var(--warning) / 0.18)" stroke="hsl(var(--warning))" strokeWidth="1.6" />
    <path d="M34 30v5" stroke="hsl(var(--warning))" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="34" cy="38" r="0.9" fill="hsl(var(--warning))" />
  </svg>
);

export const EvalsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    <rect x="8" y="8" width="24" height="30" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M13 16l3 3 6-6" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 26l3 3 6-6" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 35h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="35" cy="33" r="8" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="1.6" />
    <path d="M35 29v4l2.5 2" stroke="hsl(var(--primary))" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const CuratorIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    {/* Stacked layers */}
    <rect x="10" y="20" width="22" height="18" rx="3" fill="hsl(var(--secondary) / 0.12)" stroke="currentColor" strokeWidth="1.6" />
    <rect x="13" y="14" width="22" height="18" rx="3" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="1.6" />
    <rect x="16" y="8" width="22" height="18" rx="3" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="1.6" />
    <path d="M21 14h12M21 18h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    {/* Sparkle / AI glow */}
    <path
      d="M37 32 L38.4 35 L41.5 36.4 L38.4 37.8 L37 41 L35.6 37.8 L32.5 36.4 L35.6 35 Z"
      fill="hsl(var(--primary))"
      stroke="hsl(var(--primary-glow))"
      strokeWidth="0.8"
      strokeLinejoin="round"
    />
    <circle cx="42" cy="30" r="1.2" fill="hsl(var(--primary-glow))" />
  </svg>
);
