import type { MetadataRoute } from "next";
import { HALL_IDS } from "@/lib/halls";

const SITE_URL = "https://metaverse-academy.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...HALL_IDS.map((id) => ({ url: `${SITE_URL}/campus/${id}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
