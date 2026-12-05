// The in-app currency, Kippenstummel: a small cigarette butt.
export default function StubIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g transform="rotate(-35 12 12)">
        <rect x="3" y="9.5" width="11" height="5" rx="1.2" fill="#F5F1E8" />
        <rect x="12" y="9.5" width="8.5" height="5" rx="1.2" fill="#E08A2E" />
        <circle cx="15" cy="11.2" r="0.6" fill="#B8641C" />
        <circle cx="17.6" cy="12.8" r="0.6" fill="#B8641C" />
        <rect x="2.2" y="9.5" width="2.2" height="5" rx="1" fill="#6B6B6B" />
        <circle cx="2.6" cy="12" r="1" fill="#FF7A1A" />
      </g>
    </svg>
  );
}
