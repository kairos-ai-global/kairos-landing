export function SystemCore({ progress, label }: { progress: number; label: string }) {
  const scale = 0.9 + progress * 0.16

  return (
    <svg
      viewBox="0 0 320 320"
      width="320"
      height="320"
      role="img"
      aria-label={label}
      style={{ transform: `scale(${scale})`, transition: 'transform .1s linear' }}
    >
      <circle cx="160" cy="160" r="126" fill="none" stroke="var(--hair)" strokeWidth="1" />
      <circle
        cx="160"
        cy="160"
        r="94"
        fill="none"
        stroke="var(--hair)"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* four inbound spokes, one per callout */}
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="160"
          y1="160"
          x2={160 + 126 * Math.cos((deg * Math.PI) / 180)}
          y2={160 + 126 * Math.sin((deg * Math.PI) / 180)}
          stroke="var(--hair)"
          strokeWidth="1"
        />
      ))}

      {/* node markers on the outer ring */}
      {[0, 90, 180, 270].map((deg, i) => (
        <circle
          key={deg}
          cx={160 + 126 * Math.cos((deg * Math.PI) / 180)}
          cy={160 + 126 * Math.sin((deg * Math.PI) / 180)}
          r="6"
          fill={progress > 0.12 + i * 0.18 ? 'var(--brand)' : 'transparent'}
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
      ))}

      {/* the core */}
      <circle cx="160" cy="160" r="52" fill="var(--ink)" />
      <circle cx="160" cy="160" r="9" fill="var(--brand)" />
      <text
        x="160"
        y="205"
        textAnchor="middle"
        fontFamily="var(--font-mono)"
        fontSize="11"
        letterSpacing="1.6"
        fill="var(--ink-3)"
      >
        KAIROS
      </text>
    </svg>
  )
}
