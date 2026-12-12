export type OwlMood = "happy" | "cheering" | "thinking" | "sad";

export interface OwlMascotProps {
  mood?: OwlMood;
  size?: number;
  className?: string;
}

export function OwlMascot({
  mood = "happy",
  size = 64,
  className = "",
}: OwlMascotProps) {
  const isCheering = mood === "cheering";
  const isSad = mood === "sad";
  const isThinking = mood === "thinking";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`DuoClone owl mascot (${mood})`}
    >
      {/* Subtle ground shadow */}
      <ellipse cx="60" cy="110" rx="28" ry="5" fill="#000000" opacity="0.1" />

      {/* Ear tufts */}
      <path d="M25 26C20 12 36 12 42 25Z" fill="#58A700" />
      <path d="M95 26C100 12 84 12 78 25Z" fill="#58A700" />
      <path d="M51 19C55 11 65 11 69 19Z" fill="#89E219" />

      {/* Wings */}
      <ellipse
        cx="21"
        cy={isCheering ? "54" : "70"}
        rx="13"
        ry="23"
        transform={isCheering ? "rotate(-34 21 54)" : "rotate(12 21 70)"}
        fill="#58A700"
      />
      <ellipse
        cx="99"
        cy={isCheering ? "54" : "70"}
        rx="13"
        ry="23"
        transform={isCheering ? "rotate(34 99 54)" : "rotate(-12 99 70)"}
        fill="#58A700"
      />

      {/* Main body */}
      <rect x="23" y="18" width="74" height="86" rx="37" fill="#58CC02" />
      <path
        d="M27 42C27 26 41 18 60 18C79 18 93 26 93 42"
        stroke="#89E219"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Belly */}
      <ellipse cx="60" cy="82" rx="23" ry="19" fill="#89E219" />
      <path
        d="M49 77Q54 83 59 77M61 77Q66 83 71 77"
        stroke="#58A700"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Eye mask */}
      <circle cx="44" cy="48" r="17" fill="#46A302" opacity="0.35" />
      <circle cx="76" cy="48" r="17" fill="#46A302" opacity="0.35" />
      <circle cx="44" cy="48" r="15.5" fill="#FFFFFF" />
      <circle cx="76" cy="48" r="15.5" fill="#FFFFFF" />

      {/* Pupils */}
      <circle
        cx={isThinking ? "47" : "45"}
        cy={isSad ? "51" : "48"}
        r="7.8"
        fill="#2B2B2B"
      />
      <circle
        cx={isThinking ? "79" : "75"}
        cy={isSad ? "51" : "48"}
        r="7.8"
        fill="#2B2B2B"
      />

      {/* Eye shine */}
      <circle cx="42" cy="44.5" r="2.8" fill="#FFFFFF" />
      <circle cx="72" cy="44.5" r="2.8" fill="#FFFFFF" />

      {/* Cheek blush on cheering */}
      {isCheering ? (
        <>
          <ellipse cx="32" cy="61" rx="5" ry="3" fill="#FF86D0" opacity="0.55" />
          <ellipse cx="88" cy="61" rx="5" ry="3" fill="#FF86D0" opacity="0.55" />
        </>
      ) : null}

      {/* Sad / Thinking brows */}
      {isSad ? (
        <>
          <path
            d="M31 35L52 40"
            stroke="#46A302"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M89 35L68 40"
            stroke="#46A302"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      ) : isThinking ? (
        <path
          d="M66 33Q76 29 86 34"
          stroke="#46A302"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : null}

      {/* Beak */}
      <path d="M52 55L68 55L60 67Z" fill="#FFC800" />
      <path d="M54 55L66 55L60 61Z" fill="#FF9600" />

      {/* Feet */}
      <rect x="40" y="100" width="14" height="8" rx="4" fill="#FF9600" />
      <rect x="66" y="100" width="14" height="8" rx="4" fill="#FF9600" />
    </svg>
  );
}
