interface FantasyBackgroundProps {
  worldId: number;
  isBoss?: boolean;
}

const WORLD_THEMES: Record<number, { sky: string; ground: string; accent: string }> = {
  1: { sky: "#1a3a2a", ground: "#0f2818", accent: "#34d399" },
  2: { sky: "#1a2e1a", ground: "#0d1f0d", accent: "#4ade80" },
  3: { sky: "#1a1a2e", ground: "#12101a", accent: "#a78bfa" },
  4: { sky: "#2e2410", ground: "#1a1408", accent: "#fbbf24" },
  5: { sky: "#1a2840", ground: "#0d1828", accent: "#60a5fa" },
  6: { sky: "#2e1010", ground: "#1a0808", accent: "#f87171" },
  7: { sky: "#0a2030", ground: "#061018", accent: "#22d3ee" },
  8: { sky: "#1a2040", ground: "#0d1028", accent: "#818cf8" },
  9: { sky: "#100820", ground: "#080410", accent: "#c084fc" },
  10: { sky: "#180828", ground: "#0c0414", accent: "#f472b6" },
};

export default function FantasyBackground({ worldId, isBoss }: FantasyBackgroundProps) {
  const theme = WORLD_THEMES[worldId] ?? WORLD_THEMES[1];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${theme.sky} 0%, ${theme.ground} 55%, #050308 100%)`,
        }}
      />

      {/* Distant mountains */}
      <svg className="absolute bottom-[18%] left-0 w-full h-[35%] opacity-40" viewBox="0 0 400 120" preserveAspectRatio="none">
        <path
          d="M0 120 L0 80 L40 50 L80 70 L120 30 L160 55 L200 20 L240 45 L280 25 L320 50 L360 35 L400 60 L400 120 Z"
          fill={theme.ground}
          opacity="0.8"
        />
        <path
          d="M0 120 L0 95 L60 75 L100 85 L150 65 L200 80 L260 60 L320 75 L380 65 L400 80 L400 120 Z"
          fill={theme.accent}
          opacity="0.15"
        />
      </svg>

      {/* Ground platform */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[22%]"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${theme.ground}88 30%, #0a0618 100%)`,
        }}
      />

      {/* Arena ring */}
      <div
        className="absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[75%] h-[8%] rounded-[50%] border opacity-30"
        style={{ borderColor: theme.accent, boxShadow: `0 0 30px ${theme.accent}33 inset` }}
      />

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full animate-pulse"
          style={{
            left: `${5 + (i * 8) % 90}%`,
            top: `${10 + (i * 13) % 60}%`,
            width: i % 3 === 0 ? 3 : 2,
            height: i % 3 === 0 ? 3 : 2,
            backgroundColor: theme.accent,
            opacity: 0.2 + (i % 5) * 0.08,
            animationDelay: `${i * 0.35}s`,
            animationDuration: `${2 + (i % 4)}s`,
          }}
        />
      ))}

      {/* Boss aura */}
      {isBoss && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background: `radial-gradient(ellipse at center 60%, rgba(220,38,38,0.15) 0%, transparent 65%)`,
          }}
        />
      )}

      {/* Side pillars */}
      <div className="absolute bottom-[15%] left-[8%] w-3 h-24 rounded-t-full opacity-20" style={{ background: theme.accent }} />
      <div className="absolute bottom-[15%] right-[8%] w-3 h-24 rounded-t-full opacity-20" style={{ background: theme.accent }} />
    </div>
  );
}
