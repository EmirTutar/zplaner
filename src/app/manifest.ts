import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "zplaner",
    short_name: "zplaner",
    display: "standalone",
    start_url: "/",
    background_color: "#0b0c11",
    theme_color: "#c42b6a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
