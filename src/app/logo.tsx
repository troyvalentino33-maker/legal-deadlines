// The app's logo mark: a green badge with the scales of justice.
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
      <line x1="16" y1="7" x2="16" y2="23" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="8" y1="8" x2="24" y2="8" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="7" r="1.8" fill="#ffffff" />
      <line x1="8" y1="8" x2="5.6" y2="14.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="8" y1="8" x2="10.4" y2="14.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M5.6 14.5h4.8a2.4 2.4 0 0 1-4.8 0z" fill="#ffffff" />
      <line x1="24" y1="8" x2="21.6" y2="14.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="24" y1="8" x2="26.4" y2="14.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M21.6 14.5h4.8a2.4 2.4 0 0 1-4.8 0z" fill="#ffffff" />
      <path d="M12.5 25.5h7l-1.2-2h-4.6z" fill="#ffffff" />
    </svg>
  );
}
