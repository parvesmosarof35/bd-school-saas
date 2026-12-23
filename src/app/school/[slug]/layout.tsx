import type { Metadata } from "next";
import { dbConnect } from "@/lib/db";
import { School } from "@/models/School";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    await dbConnect();
    const school = await School.findOne({ slug }).lean();
    if (!school) {
      return { title: "School Portal" };
    }
    const title = `${school.name} (${school.nameBn}) — EIIN ${school.eiin}`;
    const description = `Official public portal for ${school.name}, ${school.board} Board (${school.address}). Check published GPA results, notice board, faculty directory, and apply for online admission.`;
    return {
      title,
      description,
      alternates: { canonical: `/school/${slug}` },
      openGraph: {
        title,
        description,
        images: [{ url: school.bannerUrl || "/images/hero-campus.jpg", width: 1200, height: 630 }],
      },
    };
  } catch {
    return { title: "School Portal" };
  }
}

export default function SchoolPortalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
