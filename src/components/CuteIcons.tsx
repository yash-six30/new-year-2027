interface IconProps {
  size?: number;
  color?: string;
  accent?: string;
  className?: string;
}

export function HeartIcon({ size = 24, color = '#C9785D', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} className={className} aria-hidden="true">
      <path d="M12 20.5s-7.4-4.5-9.7-8.9C.7 8.4 2.7 4.7 6.3 4.7c2.1 0 3.8 1.2 4.8 2.8L12 9l.9-1.5c1-1.6 2.7-2.8 4.8-2.8 3.6 0 5.6 3.7 4 6.9-2.3 4.4-9.7 8.9-9.7 8.9z" />
    </svg>
  );
}

export function SparkleIcon({ size = 26, color = '#C9785D', accent = '#F4C7C3', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M16 3l2.7 8.3L27 14l-8.3 2.7L16 25l-2.7-8.3L5 14l8.3-2.7L16 3z" fill={color} />
      <path d="M25 21l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" fill={accent} />
      <circle cx="8" cy="7" r="1.8" fill={accent} />
    </svg>
  );
}

export function HugIcon({ size = 38, color = '#C9785D', accent = '#F4C7C3', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={accent} opacity="0.55" />
      <circle cx="17.5" cy="18.5" r="4.2" fill={color} />
      <circle cx="30.5" cy="18.5" r="4.2" fill={color} />
      <path d="M10.5 34c1-6.5 6.5-10.5 13.5-10.5S36.5 27.5 37.5 34" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M13 27.5c4.2 3.8 10 5.5 11 5.5s6.8-1.7 11-5.5" stroke="#4A342E" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 14.2c-.8-1.4-2.5-1.4-3-.1-.5 1.3.7 2.5 3 4 2.3-1.5 3.5-2.7 3-4-.5-1.3-2.2-1.3-3 .1z" fill="#E06D53" />
    </svg>
  );
}

export function ShoppingBagIcon({ size = 38, color = '#C9785D', accent = '#F4C7C3', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={accent} opacity="0.55" />
      <path d="M18 19v-3a6 6 0 0 1 12 0v3" stroke="#4A342E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M13 18h22l-2 17a3 3 0 0 1-3 2.6H18a3 3 0 0 1-3-2.6L13 18z" fill={color} />
      <path d="M24 25c-1.2-1.8-3.8-1.6-4.2.5-.4 2 1.6 3.7 4.2 5.4 2.6-1.7 4.6-3.4 4.2-5.4-.4-2.1-3-2.3-4.2-.5z" fill="#FFF6EC" />
    </svg>
  );
}

export function ForgiveCardIcon({ size = 38, color = '#C9785D', accent = '#F4C7C3', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={accent} opacity="0.55" />
      <rect x="10" y="15" width="28" height="19" rx="5" fill="#FFFDF9" stroke={color} strokeWidth="2.4" />
      <path d="M10 21h28" stroke={color} strokeWidth="2" strokeDasharray="3 3" />
      <path d="M24 29c-1.1-1.6-3.3-1.4-3.6.4-.3 1.7 1.3 3.1 3.6 4.5 2.3-1.4 3.9-2.8 3.6-4.5-.3-1.8-2.5-2-3.6-.4z" fill={color} />
      <circle cx="15" cy="18" r="1.4" fill={color} />
      <circle cx="33" cy="18" r="1.4" fill={color} />
    </svg>
  );
}

export function GiftBoxIcon({ size = 38, color = '#C9785D', accent = '#F4C7C3', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="21" width="28" height="18" rx="4" fill={accent} stroke={color} strokeWidth="2.2" />
      <rect x="8" y="16" width="32" height="7" rx="3" fill={color} />
      <rect x="21.5" y="16" width="5" height="23" fill="#FFF6EC" />
      <path d="M24 16c-4-5-9-5-9-2s5 2 9 2z" fill="#FFE4C7" stroke={color} strokeWidth="1.6" />
      <path d="M24 16c4-5 9-5 9-2s-5 2-9 2z" fill="#FFE4C7" stroke={color} strokeWidth="1.6" />
    </svg>
  );
}

export function EnvelopeIcon({ size = 56, color = '#C9785D', accent = '#F4C7C3', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="8" y="16" width="48" height="34" rx="8" fill="#FFFDF9" stroke={color} strokeWidth="2.6" />
      <path d="M10 19l22 17 22-17" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="36" r="7" fill={accent} />
      <path d="M32 39.2s-4.2-2.5-5.2-5c-.8-1.8.4-3.6 2.1-3.6 1.1 0 2.1.6 3.1 1.7 1-1.1 2-1.7 3.1-1.7 1.7 0 2.9 1.8 2.1 3.6-1 2.5-5.2 5-5.2 5z" fill={color} />
    </svg>
  );
}

export function HeadphonesIcon({ size = 20, color = 'currentColor', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}

export function CuteFaceIcon({
  mood,
  size = 54,
}: {
  mood: 'pleading' | 'happy' | 'blush' | 'celebrate';
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#FAE1DE" stroke="#C9785D" strokeWidth="2.4" />
      {/* Rosy cheeks */}
      <ellipse cx="19" cy="37" rx="5" ry="3.2" fill="#F4A8A2" opacity="0.7" />
      <ellipse cx="45" cy="37" rx="5" ry="3.2" fill="#F4A8A2" opacity="0.7" />

      {mood === 'pleading' && (
        <>
          <circle cx="23" cy="28" r="4.2" fill="#4A342E" />
          <circle cx="21.5" cy="26.5" r="1.5" fill="#FFFDF9" />
          <circle cx="41" cy="28" r="4.2" fill="#4A342E" />
          <circle cx="39.5" cy="26.5" r="1.5" fill="#FFFDF9" />
          <path d="M27 40q5-3.5 10 0" stroke="#4A342E" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {mood === 'happy' && (
        <>
          <path d="M19 28q4-4.5 8 0" stroke="#4A342E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M37 28q4-4.5 8 0" stroke="#4A342E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M25 38q7 7 14 0" stroke="#4A342E" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}

      {mood === 'blush' && (
        <>
          <circle cx="23" cy="28" r="3" fill="#4A342E" />
          <circle cx="41" cy="28" r="3" fill="#4A342E" />
          <path d="M27 39q5 4.5 10 0" stroke="#4A342E" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 14l1.2 3.2L50 18.5l-2.8 1.2L46 23l-1.2-3.3L42 18.5l2.8-1.3L46 14z" fill="#C9785D" />
        </>
      )}

      {mood === 'celebrate' && (
        <>
          <path d="M19 28q4-5 8 0" stroke="#4A342E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M37 28q4-5 8 0" stroke="#4A342E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 37q8 9 16 0z" fill="#C9785D" />
          <path d="M14 14l1.2 3L18 18.2l-2.8 1.2L14 22.5l-1.2-3.1L10 18.2l2.8-1.2L14 14z" fill="#C9785D" />
          <path d="M51 12l1.2 3.2L55 16.5l-2.8 1.2L51 21l-1.2-3.3L47 16.5l2.8-1.3L51 12z" fill="#E09F7D" />
        </>
      )}
    </svg>
  );
}

export function DoubleHeartIcon({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M27 46s-11-6.8-14.4-13.4C10 27.5 13 22 18.5 22c3.2 0 5.8 1.8 7.3 4.2L27 28.5l1.2-2.3C29.7 23.8 32.3 22 35.5 22c5.5 0 8.5 5.5 5.9 10.6C38 39.2 27 46 27 46z"
        fill="#C9785D"
      />
      <path
        d="M42 30s-6.5-4-8.5-7.9c-1.5-3 .3-6.1 3.5-6.1 1.9 0 3.4 1 4.3 2.5L42 20l.7-1.5c.9-1.5 2.4-2.5 4.3-2.5 3.2 0 5 3.1 3.5 6.1C48.5 26 42 30 42 30z"
        fill="#F4A8A2"
      />
    </svg>
  );
}

export function CheckBadgeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#C9785D" />
      <path d="M7.5 12.4l3 3 6-6.2" stroke="#FFFDF9" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
