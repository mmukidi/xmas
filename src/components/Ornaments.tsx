/** Decorative SVG baubles that float at different depths (parallax). */
export function Bauble({
  className = "",
  color = "#c8102e",
  size = 64,
  style,
}: {
  className?: string;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}) {
  const id = `b${color.replace("#", "")}${size}`;
  return (
    <svg
      aria-hidden="true"
      className={`orn ${className}`}
      style={style}
      width={size}
      height={size * 1.2}
      viewBox="0 0 64 77"
    >
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".18" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </radialGradient>
      </defs>
      <rect x="27" y="2" width="10" height="9" rx="2" fill="#e9bf5c" />
      <path d="M32 11v6" stroke="#e9bf5c" strokeWidth="2" />
      <circle cx="32" cy="45" r="27" fill={`url(#${id})`} />
      <path d="M12 40c6-6 14-8 22-6" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Star({
  className = "",
  size = 40,
  float = true,
}: {
  className?: string;
  size?: number;
  float?: boolean;
}) {
  return (
    <svg aria-hidden="true" className={`${float ? "orn" : "inline-block"} ${className}`} width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M12 1.5l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.8l7.1-.7z"
        fill="#ffd978"
        stroke="#b3862d"
        strokeWidth=".6"
      />
    </svg>
  );
}
