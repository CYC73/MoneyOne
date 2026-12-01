
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";


const islandPlaces = [
  {
    id: "insights",
    name: "Insights Observatory",
    label: "Insights",
    description: "Discover your financial patterns and hidden money leaks.",
    href: "/insights",
    left: "45%",
    top: "8%",
    width: "20%",
    height: "17%",
  },
  {
    id: "transactions",
    name: "Transaction Station",
    label: "Transactions",
    description: "Explore and manage all your financial records.",
    href: "/transactions",
    left: "59%",
    top: "31%",
    width: "26%",
    height: "14%",
  },
  {
    id: "wallet",
    name: "Wallet Center",
    label: "Wallet",
    description: "See your income, spending, cash flow and savings.",
    href: "/wallet",
    left: "17%",
    top: "52%",
    width: "25%",
    height: "15%",
  },
];


export function MoneyIsland() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [hovered, setHovered] = useState<string | null>(null);
  const [navigating, setNavigating] = useState<string | null>(null);

  // Greeting follows the user's real local time instead of a hard-coded line.
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  const today = new Intl.DateTimeFormat("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const handlePlaceClick = (placeId: string, href: string) => {
    // Quick zoom-and-fade on the tapped building before navigating,
    // so the click feels responsive instead of an abrupt page swap.
    setNavigating(placeId);

    const month = searchParams.get("month");
    const target = month ? `${href}?month=${month}` : href;

    setTimeout(() => {
      router.push(target);
    }, 180);
  };

  return (
    <section className="mo-island-card">
      <div className="mo-island-heading">
        <div>
          <p className="mo-island-eyebrow">
            YOUR MONEY, YOUR STORY ✨
          </p>

          <h2>
            {greeting}! 👋
          </h2>

          <p>
            {today}
          </p>
        </div>
      </div>

      {/* Island Image + Interactive Hotspots */}
      <div
        className={`mo-island-image-wrap mo-island-image-fit ${
          navigating ? "is-navigating" : ""
        }`}
      >

        <img
          src="/images/money-island.jpg"
          alt="MoneyOne's floating financial island"
          className="mo-island-image"
        />

        {islandPlaces.map((place) => (
        <button
          key={place.id}
          type="button"
          aria-label={`Select ${place.name}`}
          onClick={() => handlePlaceClick(place.id, place.href)}
          onMouseEnter={() => setHovered(place.id)}
          onMouseLeave={() => setHovered(null)}
          className={`mo-island-hotspot ${
            hovered === place.id ? "is-hovered" : ""
          } ${navigating === place.id ? "is-navigating" : ""}`}
          data-place={place.id}
          style={{
            left: place.left,
            top: place.top,
            width: place.width,
            height: place.height,
            
          }}
        >
          <span className="mo-island-hotspot-label">
            {place.label}
          </span>
        </button>
        ))}
      </div>
    </section>
  );
}
