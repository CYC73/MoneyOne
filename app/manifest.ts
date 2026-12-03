import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MoneyOne — Your Money, All in One Place",
    short_name: "MoneyOne",
    description:
      "Capture your transactions, organise your finances, and understand where your money goes.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFDFC",
    theme_color: "#F29979",
    orientation: "portrait",
    icons: [
      {
        src: "/images/icons/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/icons/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
