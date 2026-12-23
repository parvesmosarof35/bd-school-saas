import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bd-school-saas-2979-72-61-73-189.sslip.io";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register-school", "/school/"],
        disallow: ["/dashboard", "/super-admin", "/portal", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
