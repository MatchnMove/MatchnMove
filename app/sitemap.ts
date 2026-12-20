import type { MetadataRoute } from "next";
import { NZ_SERVICE_AREAS } from "@/lib/nz-regions";
import { getPublicMovers } from "@/lib/public-movers";
import { articleResources } from "@/lib/moving-resources";
import { SITE_URL, toRegionSlug } from "@/lib/seo";
import { CITY_PAGES, ROUTE_PAGES } from "@/lib/seo-locations";
import { MOVING_SERVICES } from "@/lib/moving-services";

const publicRoutes = [
  "",
  "/quote",
  "/moving-companies",
  "/moving-services",
  "/cleaning-quotes",
  "/movers",
  "/about",
  "/trust",
  "/moving-inventory",
  "/cleaner/partner",
  "/faq",
  "/contact",
  "/resources",
  "/resources/moving-cost-calculator",
  "/mover/pricing",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const movers = await getPublicMovers();

  const staticPages: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/quote" ? 0.95 : 0.7,
  }));

  const movingRegionPages: MetadataRoute.Sitemap = NZ_SERVICE_AREAS.map(
    (region) => ({
      url: `${SITE_URL}/moving-quotes/${toRegionSlug(region)}`,
      changeFrequency: "monthly",
      priority: 0.85,
    }),
  );

  const cleaningRegionPages: MetadataRoute.Sitemap = NZ_SERVICE_AREAS.map(
    (region) => ({
      url: `${SITE_URL}/cleaning-quotes/${toRegionSlug(region)}`,
      changeFrequency: "monthly",
      priority: 0.85,
    }),
  );

  const moverPages: MetadataRoute.Sitemap = movers.map((mover) => ({
    url: `${SITE_URL}/movers/${mover.id}`,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const resourcePages: MetadataRoute.Sitemap = articleResources.map(
    (resource) => ({
      url: `${SITE_URL}/resources/${resource.slug}`,
      changeFrequency: "monthly",
      priority:
        resource.slug === "nz-moving-costs-2026" ||
        resource.slug === "end-of-tenancy-cleaning-nz-guide"
          ? 0.9
          : 0.8,
    }),
  );

  const cityPages: MetadataRoute.Sitemap = CITY_PAGES.map((city) => ({
    url: `${SITE_URL}/moving-companies/${city.slug}`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const routePages: MetadataRoute.Sitemap = ROUTE_PAGES.map((route) => ({
    url: `${SITE_URL}/moving-routes/${route.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const servicePages: MetadataRoute.Sitemap = MOVING_SERVICES.map((service) => ({
    url: `${SITE_URL}/moving-services/${service.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    ...staticPages,
    ...cityPages,
    ...routePages,
    ...servicePages,
    ...resourcePages,
    ...movingRegionPages,
    ...cleaningRegionPages,
    ...moverPages,
  ];
}
