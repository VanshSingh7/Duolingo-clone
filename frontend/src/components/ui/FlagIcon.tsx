export function FlagIcon({
  lang,
  fallback,
  size = 24,
}: {
  lang?: string | null;
  fallback?: string;
  size?: number;
}) {
  const height = Math.round((size * 3) / 4);

  if (lang === "es") {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 24 18"
        className="shrink-0 rounded-[4px] border border-black/15"
        aria-hidden="true"
      >
        <rect width="24" height="18" fill="#AA151B" />
        <rect y="4.5" width="24" height="9" fill="#F1BF00" />
      </svg>
    );
  }

  if (lang === "fr") {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 24 18"
        className="shrink-0 rounded-[4px] border border-black/15"
        aria-hidden="true"
      >
        <rect width="8" height="18" fill="#0055A4" />
        <rect x="8" width="8" height="18" fill="#FFFFFF" />
        <rect x="16" width="8" height="18" fill="#EF4135" />
      </svg>
    );
  }

  return <span className="text-lg leading-none">{fallback ?? "🌐"}</span>;
}
