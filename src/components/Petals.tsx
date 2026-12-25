import { useMemo } from 'react';

interface PetalsProps {
  count?: number;
  variant?: 'mixed' | 'petals' | 'hearts';
}

export function Petals({ count = 14, variant = 'mixed' }: PetalsProps) {
  const items = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const left = ((i * 37 + 11) % 92) + 4;
      const delay = (i * 1.15) % 10;
      const duration = 10 + (i % 5) * 2.4;
      const size = 10 + (i % 4) * 3.5;
      const drift = i % 2 === 0 ? 22 + (i % 3) * 10 : -(22 + (i % 3) * 10);
      const rot = i % 2 === 0 ? 180 : -160;
      const opacity = 0.35 + (i % 4) * 0.1;
      const isHeart = variant === 'hearts' || (variant === 'mixed' && i % 3 === 0);

      return { id: i, left, delay, duration, size, drift, rot, opacity, isHeart };
    });
  }, [count, variant]);

  return (
    <div className="petals-layer" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className="floating-item"
          style={
            {
              left: `${item.left}%`,
              animationDelay: `-${item.delay}s`,
              animationDuration: `${item.duration}s`,
              '--p-drift': `${item.drift}px`,
              '--p-rot': `${item.rot}deg`,
              '--p-opacity': String(item.opacity),
            } as React.CSSProperties
          }
        >
          {item.isHeart ? (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill="#C9785D">
              <path d="M12 20.5s-7.4-4.5-9.7-8.9C.7 8.4 2.7 4.7 6.3 4.7c2.1 0 3.8 1.2 4.8 2.8L12 9l.9-1.5c1-1.6 2.7-2.8 4.8-2.8 3.6 0 5.6 3.7 4 6.9-2.3 4.4-9.7 8.9-9.7 8.9z" />
            </svg>
          ) : (
            <svg width={item.size} height={item.size * 1.25} viewBox="0 0 20 25" fill="#F4C7C3">
              <path d="M10 1C15.5 6.5 18 12.5 14 19c-2 3.2-6 3.2-8 0C2 12.5 4.5 6.5 10 1z" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
