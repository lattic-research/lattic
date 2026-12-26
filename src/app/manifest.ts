import type { MetadataRoute } from "next";

/** The name and logo a phone uses when someone adds Lattic to their home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lattic",
    short_name: "Lattic",
    description: "A student-run, 8-week research cohort for Grades 8 to 12.",
    start_url: "/",
    display: "browser",
    background_color: "#0c0d10",
    theme_color: "#0c0d10",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
