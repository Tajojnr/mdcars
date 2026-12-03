"use client";

type Props = { progress: number; done: boolean };

export default function SpeedometerLoader({ progress, done }: Props) {
  const pct = Math.max(0, Math.min(1, progress));
  const angle = -120 + pct * 240;
  const arcLength = 377;
  const ticks = Array.from({ length: 13 }, (_, i) => -120 + i * 20);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian transition-opacity duration-700 ${
        done ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden={done}
    >
      <svg viewBox="0 0 300 300" className="w-64 sm:w-80">
        <circle cx="150" cy="150" r="130" fill="#0f0f12" stroke="#2a2a30" strokeWidth="2" />
        <path
          d="M 53.7 236.3 A 136 136 0 1 1 246.3 236.3"
          fill="none"
          stroke="#2a2a30"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 53.7 236.3 A 136 136 0 1 1 246.3 236.3"
          fill="none"
          stroke="#e10600"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${arcLength * pct} ${arcLength}`}
          style={{ filter: "drop-shadow(0 0 6px #e10600)", transition: "stroke-dasharray 0.3s ease-out" }}
        />
        {ticks.map((a, i) => (
          <line
            key={a}
            x1="150" y1="30" x2="150" y2={i % 3 === 0 ? 48 : 40}
            stroke={i / 12 <= pct ? "#f5f5f2" : "#555"}
            strokeWidth={i % 3 === 0 ? 3 : 1.5}
            transform={`rotate(${a} 150 150)`}
          />
        ))}
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "150px 150px", transition: "transform 0.3s ease-out" }}>
          <polygon points="147,150 153,150 150,42" fill="#e10600" />
        </g>
        <circle cx="150" cy="150" r="10" fill="#151518" stroke="#b8bcc4" strokeWidth="2" />
        <text x="150" y="215" textAnchor="middle" fill="#f5f5f2" fontSize="34" fontFamily="var(--font-bebas)" letterSpacing="3">
          {Math.round(pct * 100)}
        </text>
      </svg>
      <p className="mt-6 font-display text-3xl tracking-[0.25em] text-porcelain">
        MD <span className="text-red">CARS</span>
      </p>
    </div>
  );
}
