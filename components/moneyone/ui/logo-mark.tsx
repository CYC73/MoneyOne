
type LogoMarkProps = {
  size?: number;
};

// MoneyOne brand mark: a coin with a bold "1" on the coral block.
// Pure SVG so it stays crisp at any size (sidebar, mobile header, favicon).
export function LogoMark({ size = 44 }: LogoMarkProps) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-2xl bg-[#F29979] shadow-sm"
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.6}
        height={size * 0.6}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="15" fill="#FFFDFC" />
        <circle
          cx="24"
          cy="24"
          r="11.5"
          stroke="#F29979"
          strokeWidth="2"
          fill="none"
        />
        <text
          x="24"
          y="30"
          textAnchor="middle"
          fontSize="17"
          fontWeight="900"
          fill="#F29979"
          fontFamily="inherit"
        >
          1
        </text>
      </svg>
    </div>
  );
}
