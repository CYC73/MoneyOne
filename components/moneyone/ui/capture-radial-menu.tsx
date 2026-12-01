
"use client";

import { useRouter } from "next/navigation";

type CaptureRadialMenuProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const captureOptions = [
  {
    id: "voice",
    label: "Voice",
    icon: "/images/icons/nav-voice.png",
    href: "/capture/voice",
    left: "14%",
    top: "55%",
    surface: "from-[#FFE8DC] to-[#F5C8B8]",
    glow: "rgba(242,153,121,0.35)",
  },
  {
    id: "upload",
    label: "Upload",
    icon: "/images/icons/nav-upload.png",
    href: "/capture/upload",
    left: "33%",
    top: "22%",
    surface: "from-[#E5F3E8] to-[#C8E3D0]",
    glow: "rgba(126,180,142,0.35)",
  },
  {
    id: "manual",
    label: "Manual",
    icon: "/images/icons/nav-manual.png",
    href: "/capture/manual",
    left: "67%",
    top: "22%",
    surface: "from-[#F0E7FC] to-[#D8C8F0]",
    glow: "rgba(170,140,210,0.35)",
  },
  {
    id: "scan",
    label: "Scan",
    icon: "/images/icons/nav-scan.png",
    href: "/capture/scan",
    left: "86%",
    top: "55%",
    surface: "from-[#E2EFFB] to-[#C3DDF5]",
    glow: "rgba(120,165,210,0.35)",
  },
];

export function CaptureRadialMenu({
  isOpen,
  onOpenChange,
}: CaptureRadialMenuProps) {
  const router = useRouter();

  const handleSelect = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <>
      {/* Background Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close capture menu"
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-40 bg-[#34302E]/45 backdrop-blur-[6px]"
        />
      )}

      {/* Semi-Circular Radial Menu */}
      <div
        className={`fixed bottom-[88px] left-1/2 z-50 h-[210px] w-[min(360px,calc(100vw-16px))] -translate-x-1/2 transition-all duration-500 ${
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-8 opacity-0"
        }`}
      >
        {captureOptions.map((option, index) => (
          <div
            key={option.id}
            className="absolute -translate-x-1/2"
            style={{
              left: option.left,
              top: option.top,
            }}
          >
            <button
              type="button"
              aria-label={`Open ${option.label} capture`}
              tabIndex={isOpen ? 0 : -1}
              onClick={() => handleSelect(option.href)}
              style={{
                transitionDelay: isOpen ? `${index * 80}ms` : "0ms",
                boxShadow: `0 12px 28px ${option.glow}`,
              }}
              className={`group relative flex h-[82px] w-[82px] flex-col items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-gradient-to-br ${option.surface} shadow-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen
                  ? "scale-100 opacity-100"
                  : "scale-75 opacity-0"
              } hover:scale-110 hover:shadow-xl active:scale-95`}
            >
              {/* Glass Highlight */}
              <span className="pointer-events-none absolute inset-[3px] rounded-full border border-white/60" />

              <span className="pointer-events-none absolute -left-5 -top-8 h-16 w-16 rounded-full bg-white/50 blur-xl" />

              {/* Decorative Shine */}
              <span className="pointer-events-none absolute right-5 top-4 h-2 w-2 rounded-full bg-white/90 shadow-[0_0_10px_white]" />

              {/* Icon */}
              <span className="mo-capture-float relative z-10 flex h-9 w-9 items-center justify-center">
                <img
                  src={option.icon}
                  alt=""
                  className="h-full w-full object-contain drop-shadow-sm"
                />
              </span>

              {/* Label */}
              <span className="relative z-10 mt-1 text-[10px] font-extrabold tracking-wide text-[#62574F]">
                {option.label}
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Mobile Capture Button */}
      <button
        type="button"
        aria-label={isOpen ? "Close capture menu" : "Open capture menu"}
        aria-expanded={isOpen}
        onClick={() => onOpenChange(!isOpen)}
        className="fixed bottom-4 left-1/2 z-[60] flex h-[62px] w-[62px] -translate-x-1/2 items-center justify-center rounded-full border border-white/60 bg-gradient-to-br from-[#F8B69C] to-[#ED896C] text-3xl text-white shadow-[0_8px_28px_rgba(242,153,121,0.45)] transition-all duration-300 hover:scale-110 hover:shadow-[0_10px_32px_rgba(242,153,121,0.6)] active:scale-95 lg:hidden"
      >
        <span
          className={`transition-transform duration-500 ease-out ${
            isOpen ? "rotate-45" : "rotate-0"
          }`}
        >
          +
        </span>
      </button>
    </>
  );
}
