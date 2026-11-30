import type { MetadataRoute } from "next";

const BASE_URL = "https://theomnexlabs.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const routes: {
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }[] = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/features", changeFrequency: "weekly", priority: 0.9 },
    { path: "/brain", changeFrequency: "weekly", priority: 0.9 },
    { path: "/ai", changeFrequency: "weekly", priority: 0.9 },
    { path: "/workflows", changeFrequency: "weekly", priority: 0.85 },
    { path: "/security", changeFrequency: "monthly", priority: 0.85 },
    { path: "/pricing", changeFrequency: "weekly", priority: 0.9 },
    { path: "/docs", changeFrequency: "weekly", priority: 0.85 },
    { path: "/investors", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
    { path: "/freelancers", changeFrequency: "monthly", priority: 0.75 },
    { path: "/agencies", changeFrequency: "monthly", priority: 0.75 },
    { path: "/sales-ops", changeFrequency: "monthly", priority: 0.75 },
    { path: "/enterprise", changeFrequency: "monthly", priority: 0.8 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.5 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.5 },
    { path: "/login", changeFrequency: "monthly", priority: 0.4 },
    { path: "/signup", changeFrequency: "monthly", priority: 0.5 },
  ];

  return routes.map((route) => ({
    url: route.path === "/" ? `${BASE_URL}/` : `${BASE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
