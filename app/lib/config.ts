import { bgitVersion } from "./generated-release";

export const siteConfig = {
  version: bgitVersion,
  url: "https://bgitcli.com",
  github: "https://github.com/byterings/bgit",
  releases: "https://github.com/byterings/bgit/releases",
  downloadStatsUrl: process.env.NEXT_PUBLIC_BGIT_DOWNLOAD_STATS_URL || "https://raw.githubusercontent.com/byterings/bgit/main/download-stats.json",
  name: "bgit",
  author: "ByteRings",
  authorUrl: "https://byterings.com",
  contactEmail: "bgit@byterings.com",
  ogImage: "/images/og-image.png",
} as const;
