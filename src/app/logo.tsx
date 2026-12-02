// The app's logo mark: a green badge with a calendar and a check.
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
      <rect x="7.5" y="9" width="17" height="15.5" rx="3" fill="#ffffff" />
      <line
        x1="7.5"
        y1="13.6"
        x2="24.5"
        y2="13.6"
        stroke="#0b7d46"
        strokeOpacity="0.16"
        strokeWidth="1.6"
      />
      <rect x="11" y="6.2" width="2.4" height="5.2" rx="1.2" fill="#ffffff" />
      <rect x="18.6" y="6.2" width="2.4" height="5.2" rx="1.2" fill="#ffffff" />
      <path
        d="M11.4 18.4l3.3 3.3 6-6.6"
        fill="none"
        stroke="#0b7d46"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
