import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";

const BASE_URL = "https://docs.oraxbot.com";
const APP_DIR = path.join(process.cwd(), "app");

function collectPages(dir: string, prefix = ""): { route: string; mtime: Date }[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const pages: { route: string; mtime: Date }[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("_") || entry.name.startsWith("(")) continue;
      pages.push(...collectPages(fullPath, `${prefix}/${entry.name}`));
    } else if (entry.name === "page.mdx" || entry.name === "page.tsx") {
      const { mtime } = fs.statSync(fullPath);
      pages.push({ route: prefix || "/", mtime });
    }
  }

  return pages;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return collectPages(APP_DIR)
    .sort((a, b) => a.route.localeCompare(b.route))
    .map(({ route, mtime }) => ({
      url: route === "/" ? BASE_URL : `${BASE_URL}${route}`,
      lastModified: mtime,
      changeFrequency: route === "/" ? "weekly" : "monthly",
      priority: route === "/" ? 1.0 : route.split("/").length === 2 ? 0.8 : 0.7,
    }));
}
