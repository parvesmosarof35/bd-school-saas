import type { MetadataRoute } from "next";
import { dbConnect } from "@/lib/db";
import { School } from "@/models/School";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bd-school-saas-2979-72-61-73-189.sslip.io";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    {
      url: `${siteUrl}/register-school`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  try {
    await dbConnect();
    const schools = await School.find({ status: "ACTIVE" }).select("slug updatedAt").lean();
    const schoolRoutes: MetadataRoute.Sitemap = schools.map((s) => ({
      url: `${siteUrl}/school/${s.slug}`,
      lastModified: s.updatedAt || new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    }));
    return [...staticRoutes, ...schoolRoutes];
  } catch {
    return [
      ...staticRoutes,
      { url: `${siteUrl}/school/dhaka-model-academy`, lastModified: new Date(), priority: 0.9 },
    ];
  }
}
