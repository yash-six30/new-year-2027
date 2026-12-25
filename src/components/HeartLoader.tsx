interface HeartLoaderProps {
  label?: string;
}

export function HeartLoader({ label }: HeartLoaderProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <span className="heart-loader" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#C9785D">
          <path d="M12 20.5s-7.4-4.5-9.7-8.9C.7 8.4 2.7 4.7 6.3 4.7c2.1 0 3.8 1.2 4.8 2.8L12 9l.9-1.5c1-1.6 2.7-2.8 4.8-2.8 3.6 0 5.6 3.7 4 6.9-2.3 4.4-9.7 8.9-9.7 8.9z" />
        </svg>
      </span>
      {label ? (
        <span className="body-text" style={{ fontSize: '0.88rem', opacity: 0.8 }}>
          {label}
        </span>
      ) : null}
    </div>
  );
}
