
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
    left: "56%",
    top: "31%",
    width: "27%",
    height: "14%",
  },
  {
    id: "wallet",
    name: "Wallet Center",
    label: "Wallet",
    description: "See your income, spending, cash flow and savings.",
    href: "/wallet",
    left: "21%",
    top: "52%",
    width: "27%",
    height: "15%",
  },
];


export function MoneyIsland() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <section className="mo-island-card">
      <div className="mo-island-heading">
        <div>
          <p className="mo-island-eyebrow">
            YOUR MONEY, YOUR STORY ✨
          </p>

          <h2>Explore Your Money Island 🌴</h2>

          <p>
            Choose a building to discover your money story.
          </p>
        </div>
      </div>

      {/* Island Image + Interactive Hotspots */}
      <div className="mo-island-image-wrap mo-island-image-fit">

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
          onClick={() => {
            const month = searchParams.get("month");

            const href = month
              ? `${place.href}?month=${month}`
              : place.href;

            router.push(href);
          }}
          onMouseEnter={() => setHovered(place.id)}
          onMouseLeave={() => setHovered(null)}
          className={`mo-island-hotspot ${
            hovered === place.id ? "is-hovered" : ""
          }`}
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
