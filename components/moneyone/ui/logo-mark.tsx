
type LogoMarkProps = {
  size?: number;
};

// MoneyOne brand mark: the money bag mascot sticker.
// Uses the generated sticker image so it matches the app's kawaii style.
export function LogoMark({ size = 44 }: LogoMarkProps) {
  return (
    <img
      src="/images/icons/moneybag.png"
      alt="MoneyOne"
      width={size}
      height={size}
      className="shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(70,50,40,0.15)]"
    />
  );
}
