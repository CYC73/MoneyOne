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

// The MoneyOne money-bag mascot. Lives in the Wallet page only (it has
// open space there). Bounces in place, paces a little, and each click
// cycles to the next expression sticker with a random encouragement line.
export function MascotBuddy() {
  const [expressionIndex, setExpressionIndex] = useState(0);
  const [line, setLine] = useState<string | null>(null);
  const [offsetX, setOffsetX] = useState(0);

  // Slow wandering: every few seconds the buddy drifts a little
  // sideways, hopping along as it goes.
  useEffect(() => {
    const timer = setInterval(() => {
      setOffsetX(Math.random() * 120 - 60);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleClick = () => {
    // Cycle expressions and show a random encouragement line.
    setExpressionIndex((current) => (current + 1) % EXPRESSIONS.length);
    setLine(BUDDY_LINES[Math.floor(Math.random() * BUDDY_LINES.length)]);
  };

  const expression = EXPRESSIONS[expressionIndex];

  return (
    <div
      className="pointer-events-none fixed bottom-28 right-16 z-30 flex flex-col items-center gap-2 transition-all duration-[3800ms] ease-in-out lg:bottom-8 lg:right-28"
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
