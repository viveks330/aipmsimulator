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

export const EconomicsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    {/* Descending bars */}
    <rect x="8" y="14" width="5" height="24" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <rect x="16" y="20" width="5" height="18" rx="1" stroke="currentColor" strokeWidth="1.6" />
    <rect x="24" y="26" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.6" />
    {/* Trend line going down */}
    <path d="M10 12l8 6 8 6" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M26 24l4-2" stroke="hsl(var(--secondary))" strokeWidth="1.8" strokeLinecap="round" />
    {/* Coin accent */}
    <circle cx="37" cy="33" r="6" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="1.6" />
    <path d="M37 30v6M35.2 31.5c0-.8.8-1.3 1.8-1.3s1.8.5 1.8 1.3-.8 1.1-1.8 1.1-1.8.4-1.8 1.2.8 1.3 1.8 1.3 1.8-.5 1.8-1.3" stroke="hsl(var(--primary))" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SafetyIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    {/* Shield */}
    <path
      d="M24 6l14 4v12c0 9-6 15-14 20-8-5-14-11-14-20V10l14-4z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Warning accent */}
    <path d="M24 16v10" stroke="hsl(var(--warning))" strokeWidth="2" strokeLinecap="round" />
    <circle cx="24" cy="30" r="1.3" fill="hsl(var(--warning))" />
  </svg>
);

export const AdoptionIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" {...props}>
    {/* Funnel */}
    <path
      d="M8 10h32l-11 14v14l-10-4V24L8 10z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Two small drops at the bottom */}
    <circle cx="22" cy="42" r="1.5" fill="hsl(var(--primary))" />
    <circle cx="27" cy="42" r="1.5" fill="hsl(var(--primary))" />
  </svg>
);

