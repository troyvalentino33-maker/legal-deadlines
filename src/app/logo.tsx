// The app's logo mark: a bold "M" carrying the scales of justice, in Muntino green.
// Kept as an inline SVG so it stays crisp everywhere and matches icon.svg.
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="dl-logo-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16b06b" />
          <stop offset="1" stopColor="#0b7d46" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#dl-logo-gradient)" />

      {/* Scales of justice, resting above the M */}
      <g
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line x1="16" y1="8.6" x2="16" y2="10.8" />
        <line x1="10.8" y1="10.8" x2="21.2" y2="10.8" />
        <line x1="10.8" y1="10.8" x2="10.8" y2="12.9" />
        <line x1="21.2" y1="10.8" x2="21.2" y2="12.9" />
      </g>
      <circle cx="16" cy="8" r="1.4" fill="#ffffff" />
      <path d="M9 12.9h3.6a1.8 1.8 0 0 1-3.6 0z" fill="#ffffff" />
      <path d="M19.4 12.9h3.6a1.8 1.8 0 0 1-3.6 0z" fill="#ffffff" />

      {/* The M that carries the scales */}
      <path
        d="M9 25.5V15.5l7 5.6 7-5.6v10"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
