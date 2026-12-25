export function LockBackground() {
  return (
    <div className="lock-backdrop" aria-hidden="true">
      <div className="lock-glow lock-glow-1" />
      <div className="lock-glow lock-glow-2" />
      <div className="lock-glow lock-glow-3" />

      {/* Subtle warm botanical & star SVG linework */}
      <svg
        viewBox="0 0 430 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.42,
        }}
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="84" cy="148" r="2.2" fill="#C9785D" opacity="0.55" />
        <circle cx="348" cy="196" r="2.8" fill="#C9785D" opacity="0.45" />
        <circle cx="312" cy="702" r="2.4" fill="#C9785D" opacity="0.45" />
        <circle cx="96" cy="744" r="3" fill="#C9785D" opacity="0.4" />
        <circle cx="215" cy="94" r="1.8" fill="#C9785D" opacity="0.5" />

        <path
          d="M215 62 L218 70 L226 73 L218 76 L215 84 L212 76 L204 73 L212 70 Z"
          fill="#C9785D"
          opacity="0.35"
        />
        <path
          d="M68 292 L70.2 298 L76 300.2 L70.2 302.4 L68 308 L65.8 302.4 L60 300.2 L65.8 298 Z"
          fill="#C9785D"
          opacity="0.28"
        />
        <path
          d="M362 544 L364.5 551 L371 553.5 L364.5 556 L362 563 L359.5 556 L353 553.5 L359.5 551 Z"
          fill="#C9785D"
          opacity="0.28"
        />
        <path
          d="M140 820 Q215 780 290 820"
          stroke="#C9785D"
          strokeWidth="1"
          strokeDasharray="3 6"
          opacity="0.28"
        />
        <path
          d="M120 118 Q215 152 310 118"
          stroke="#C9785D"
          strokeWidth="1"
          strokeDasharray="3 6"
          opacity="0.22"
        />
      </svg>
    </div>
  );
}
