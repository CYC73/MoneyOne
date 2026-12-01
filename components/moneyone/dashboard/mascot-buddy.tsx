"use client";

import { useEffect, useState } from "react";

// Expression stickers of the SAME money bag character (AI-generated set).
// Clicking the buddy cycles through them.
const EXPRESSIONS = [
  { src: "/images/icons/moneybag.png", label: "MoneyOne buddy" },
  { src: "/images/icons/buddy-excited.png", label: "Buddy is excited" },
  { src: "/images/icons/buddy-shy.png", label: "Buddy feeling shy" },
  { src: "/images/icons/buddy-sleep.png", label: "Buddy sleeping" },
];

const BUDDY_LINES = [
  "Hi! Keep tracking your money.",
  "Small steps matter!",
  "I am watching your money.",
  "You are doing great!",
  "Remember to log today!",
];

// The MoneyOne money-bag mascot.
// variant "corner" (desktop-style fixed overlay) and "inline" (compact,
// sits next to the page title on mobile where the corner would overlap).
export function MascotBuddy({
  variant = "corner",
}: {
  variant?: "corner" | "inline";
}) {
  const [expressionIndex, setExpressionIndex] = useState(0);
  const [line, setLine] = useState<string | null>(null);
  const [offsetX, setOffsetX] = useState(0);

  // Slow wandering: every few seconds the buddy drifts a little
  // sideways, hopping along as it goes (corner variant only).
  useEffect(() => {
    if (variant !== "corner") return;
    const timer = setInterval(() => {
      setOffsetX(Math.random() * 120 - 60);
    }, 4000);
    return () => clearInterval(timer);
  }, [variant]);

  const handleClick = () => {
    setExpressionIndex((current) => (current + 1) % EXPRESSIONS.length);
    setLine(BUDDY_LINES[Math.floor(Math.random() * BUDDY_LINES.length)]);
  };

  const expression = EXPRESSIONS[expressionIndex];

  if (variant === "inline") {
    // Compact version beside the page title on mobile.
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={expression.label}
        className="relative flex shrink-0 cursor-pointer items-center border-0 bg-transparent p-0 outline-none lg:hidden"
      >
        <img
          src={expression.src}
          alt=""
          className="mo-buddy h-[68px] w-[68px] object-contain drop-shadow-[0_6px_14px_rgba(70,50,40,0.2)]"
        />
        {line && (
          <span className="absolute left-[72px] top-1/2 w-max max-w-[170px] -translate-y-1/2 rounded-2xl rounded-bl-sm border border-[#F1EAE5] bg-white px-3 py-2 text-left text-[11px] font-bold text-[#62574F] shadow-[0_6px_16px_rgba(70,50,40,0.12)]">
            {line}
          </span>
        )}
      </button>
    );
  }

  // Corner variant (desktop overlay in the Wallet page's open space).
  return (
    <div
      className="pointer-events-none fixed bottom-28 right-16 z-30 hidden flex-col items-center gap-2 transition-all duration-[3800ms] ease-in-out lg:flex lg:bottom-8 lg:right-28"
      style={{ transform: `translateX(${offsetX}px)` }}
    >
      {line && (
        <div className="pointer-events-auto max-w-[200px] rounded-2xl rounded-br-sm border border-[#F1EAE5] bg-white px-3 py-2 text-center text-xs font-bold text-[#62574F] shadow-[0_6px_20px_rgba(70,50,40,0.12)]">
          {line}
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        aria-label={expression.label}
        className="pointer-events-auto block cursor-pointer"
      >
        <img
          src={expression.src}
          alt=""
          className="mo-buddy h-32 w-32 object-contain drop-shadow-[0_10px_22px_rgba(70,50,40,0.25)] sm:h-44 sm:w-44"
        />
      </button>
    </div>
  );
}
