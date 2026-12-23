import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://bd-school-saas-2979-72-61-73-189.sslip.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ShikshaOS BD — Multi-Tenant School Management SaaS for Bangladesh",
    template: "%s | ShikshaOS BD",
  },
  description:
    "Complete cloud ERP & public portal for Bangladeshi schools, colleges, and madrasahs — NCTB CQ+MCQ GPA results, bKash/Nagad fee receipts, attendance, digital ID cards, and multi-school SaaS.",
  keywords: [
    "School Management Software Bangladesh",
    "School ERP SaaS Bangladesh",
    "NCTB GPA Result System",
    "bKash School Fee Management",
    "Online School Admission Bangladesh",
    "EIIN School Portal",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: siteUrl,
    siteName: "ShikshaOS BD",
    title: "ShikshaOS BD — Multi-Tenant School Management SaaS for Bangladesh",
    description:
      "Unify admissions, daily attendance, NCTB GPA results, bKash/Nagad fee receipts, and public school websites in one platform.",
    images: [
      {
        url: "/images/hero-campus.jpg",
        width: 1200,
        height: 675,
        alt: "ShikshaOS BD — Modern Bangladeshi School Campus",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShikshaOS BD — School Management SaaS",
    description:
      "Complete School ERP & Public Portal for Bangladeshi Schools, Colleges, and Madrasahs.",
    images: ["/images/hero-campus.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${hindSiliguri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
