import { useId } from "react";
import type { Monster } from "../../types";
import {
  getMonsterPalette,
  getSpriteArchetype,
  type SpriteArchetype,
} from "../../lib/monster-sprite";

interface MonsterSpriteProps {
  monster: Monster;
  size?: "sm" | "md" | "lg";
  isBoss?: boolean;
  isLowHp?: boolean;
  className?: string;
}

const SIZE_PX = { sm: 48, md: 140, lg: 200 } as const;

const DEV = import.meta.env.DEV;

function ArchetypeSvg({
  archetype,
  palette,
  isBoss,
  isLowHp,
  px,
  filterId,
}: {
  archetype: SpriteArchetype;
  palette: ReturnType<typeof getMonsterPalette>;
  isBoss: boolean;
  isLowHp: boolean;
  px: number;
  filterId: string;
}) {
  const { primary, secondary, accent, glow } = palette;
  const eye = isLowHp ? "#ef4444" : "#111827";
  const scale = isBoss ? 1.12 : 1;
  const glowOpacity = isLowHp ? 0.85 : 0.45;

  const body = (() => {
    switch (archetype) {
      case "slime":
        return (
          <>
            <ellipse cx="100" cy="118" rx="72" ry="58" fill={secondary} />
            <ellipse cx="100" cy="108" rx="64" ry="52" fill={primary} />
            <ellipse cx="82" cy="95" rx="18" ry="12" fill={accent} opacity="0.55" />
            <circle cx="78" cy="102" r="9" fill={eye} />
            <circle cx="122" cy="102" r="9" fill={eye} />
            <circle cx="81" cy="99" r="3" fill="#fff" />
            <circle cx="125" cy="99" r="3" fill="#fff" />
          </>
        );
      case "insect":
        return (
          <>
            <ellipse cx="100" cy="125" rx="40" ry="30" fill={secondary} />
            <ellipse cx="100" cy="118" rx="34" ry="26" fill={primary} />
            <ellipse cx="58" cy="95" rx="28" ry="12" fill={accent} opacity="0.7" />
            <ellipse cx="142" cy="95" rx="28" ry="12" fill={accent} opacity="0.7" />
            <circle cx="82" cy="108" r="7" fill={eye} />
            <circle cx="118" cy="108" r="7" fill={eye} />
            <path d="M100 78 L92 58 L108 58 Z" fill={secondary} />
          </>
        );
      case "mushroom":
        return (
          <>
            <rect x="78" y="108" width="44" height="36" rx="10" fill={secondary} />
            <ellipse cx="100" cy="88" rx="58" ry="34" fill={primary} />
            <circle cx="78" cy="82" r="8" fill={accent} opacity="0.8" />
            <circle cx="108" cy="76" r="6" fill={accent} opacity="0.7" />
            <circle cx="128" cy="88" r="7" fill={accent} opacity="0.75" />
            <circle cx="88" cy="118" r="5" fill={eye} />
            <circle cx="112" cy="118" r="5" fill={eye} />
          </>
        );
      case "serpent":
        return (
          <>
            <path
              d="M55 130 Q70 70 100 62 Q130 70 145 130 Q120 118 100 122 Q80 118 55 130 Z"
              fill={secondary}
            />
            <path
              d="M62 125 Q75 78 100 72 Q125 78 138 125 Q115 115 100 118 Q85 115 62 125 Z"
              fill={primary}
            />
            <circle cx="82" cy="96" r="7" fill={eye} />
            <circle cx="118" cy="96" r="7" fill={eye} />
            <path d="M100 58 L94 42 L106 42 Z" fill={accent} />
          </>
        );
      case "dragon":
        return (
          <>
            <path d="M48 132 Q55 80 100 68 Q145 80 152 132 Z" fill={secondary} />
            <path d="M55 126 Q62 86 100 76 Q138 86 145 126 Z" fill={primary} />
            <path d="M42 98 L28 72 L50 88 Z" fill={accent} opacity="0.8" />
            <path d="M158 98 L172 72 L150 88 Z" fill={accent} opacity="0.8" />
            <circle cx="82" cy="98" r="8" fill={eye} />
            <circle cx="118" cy="98" r="8" fill={eye} />
            <path d="M88 112 Q100 122 112 112" stroke={secondary} strokeWidth="4" fill="none" />
          </>
        );
      case "golem":
        return (
          <>
            <rect x="58" y="72" width="84" height="72" rx="16" fill={secondary} />
            <rect x="66" y="80" width="68" height="58" rx="12" fill={primary} />
            <rect x="72" y="98" width="20" height="16" rx="4" fill={accent} opacity="0.6" />
            <rect x="108" y="98" width="20" height="16" rx="4" fill={accent} opacity="0.6" />
            <circle cx="86" cy="104" r="6" fill={eye} />
            <circle cx="114" cy="104" r="6" fill={eye} />
          </>
        );
      case "ghost":
        return (
          <>
            <path
              d="M62 132 Q62 70 100 62 Q138 70 138 132 L124 120 L112 132 L100 118 L88 132 L76 120 Z"
              fill={primary}
              opacity="0.92"
            />
            <ellipse cx="100" cy="88" rx="34" ry="30" fill={accent} opacity="0.35" />
            <circle cx="84" cy="92" r="8" fill={eye} />
            <circle cx="116" cy="92" r="8" fill={eye} />
          </>
        );
      case "aquatic":
        return (
          <>
            <ellipse cx="100" cy="115" rx="70" ry="42" fill={secondary} />
            <ellipse cx="100" cy="108" rx="62" ry="36" fill={primary} />
            <path d="M38 108 Q20 90 34 72 L52 96 Z" fill={accent} />
            <path d="M162 108 Q180 90 166 72 L148 96 Z" fill={accent} />
            <circle cx="80" cy="102" r="8" fill={eye} />
            <circle cx="120" cy="102" r="8" fill={eye} />
          </>
        );
      case "humanoid":
        return (
          <>
            <rect x="72" y="108" width="56" height="40" rx="12" fill={secondary} />
            <circle cx="100" cy="78" r="34" fill={primary} />
            <rect x="58" y="112" width="18" height="32" rx="8" fill={accent} opacity="0.7" />
            <rect x="124" y="112" width="18" height="32" rx="8" fill={accent} opacity="0.7" />
            <circle cx="88" cy="76" r="6" fill={eye} />
            <circle cx="112" cy="76" r="6" fill={eye} />
          </>
        );
      case "cosmic":
        return (
          <>
            <circle cx="100" cy="100" r="58" fill={secondary} opacity="0.9" />
            <circle cx="100" cy="100" r="48" fill={primary} />
            <circle cx="100" cy="100" r="62" fill="none" stroke={accent} strokeWidth="3" opacity="0.7" />
            <circle cx="72" cy="88" r="10" fill={accent} />
            <circle cx="128" cy="112" r="8" fill={accent} opacity="0.8" />
            <circle cx="88" cy="96" r="7" fill={eye} />
            <circle cx="112" cy="96" r="7" fill={eye} />
          </>
        );
      case "elemental":
        return (
          <>
            <path d="M100 48 L130 132 L70 132 Z" fill={secondary} />
            <path d="M100 58 L118 124 L82 124 Z" fill={primary} />
            <circle cx="100" cy="92" r="16" fill={accent} opacity="0.55" />
            <circle cx="90" cy="98" r="6" fill={eye} />
            <circle cx="110" cy="98" r="6" fill={eye} />
          </>
        );
      case "beast":
      default:
        return (
          <>
            <ellipse cx="100" cy="120" rx="58" ry="38" fill={secondary} />
            <ellipse cx="100" cy="110" rx="50" ry="34" fill={primary} />
            <circle cx="72" cy="88" r="16" fill={primary} />
            <circle cx="128" cy="88" r="16" fill={primary} />
            <circle cx="86" cy="104" r="7" fill={eye} />
            <circle cx="114" cy="104" r="7" fill={eye} />
            <ellipse cx="100" cy="118" rx="10" ry="6" fill={accent} opacity="0.5" />
          </>
        );
    }
  })();

  return (
    <svg
      viewBox="0 0 200 160"
      width={px}
      height={Math.round(px * 0.8)}
      role="img"
      aria-label="Monster"
      className="monster-sprite__svg block"
      style={{ overflow: "visible" }}
    >
      <defs>
        <filter id={filterId}>
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={glow} floodOpacity={glowOpacity} />
        </filter>
      </defs>
      <g filter={`url(#${filterId})`} transform={`translate(100 80) scale(${scale}) translate(-100 -80)`}>
        {body}
        {isBoss && (
          <path
            d="M72 52 L88 34 L100 48 L112 34 L128 52 L118 58 L100 44 L82 58 Z"
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth="2"
          />
        )}
      </g>
    </svg>
  );
}

/** Inline SVG only — always visible, no external asset files. */
export default function MonsterSprite({
  monster,
  size = "md",
  isBoss = false,
  isLowHp = false,
  className = "",
}: MonsterSpriteProps) {
  const px = SIZE_PX[size];
  const palette = getMonsterPalette(monster.world);
  const archetype = getSpriteArchetype(monster);
  const filterId = useId().replace(/:/g, "");
  const boss = isBoss || monster.isBoss === true;

  if (DEV) {
    console.debug("[MonsterSprite] render", {
      id: monster.id,
      name: monster.name,
      archetype,
      size,
      px,
    });
  }

  return (
    <div
      data-monster-id={monster.id}
      data-testid="monster-sprite"
      className={`monster-sprite relative flex items-center justify-center ${className}`}
      style={{
        width: px,
        height: Math.round(px * 0.85),
        minWidth: px,
        minHeight: Math.round(px * 0.85),
        opacity: 1,
        visibility: "visible",
      }}
      aria-label={monster.name}
    >
      <ArchetypeSvg
        archetype={archetype}
        palette={palette}
        isBoss={boss}
        isLowHp={isLowHp}
        px={px}
        filterId={filterId}
      />
    </div>
  );
}
