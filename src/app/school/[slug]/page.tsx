import Link from "next/link";
import { dbConnect } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { School } from "@/models/School";
import { Notice } from "@/models/Notice";
import { ClassRoom } from "@/models/Academic";
import { Teacher } from "@/models/Teacher";
import { Student } from "@/models/Student";
import { Exam } from "@/models/Exam";
import { PublicSchoolClient } from "@/components/PublicSchoolClient";

export const dynamic = "force-dynamic";

export default async function PublicSchoolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await dbConnect();
  await ensureSeeded();

  const { slug } = await params;
  const school = await School.findOne({ slug }).lean();

  if (!school) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <p className="text-lg font-bold text-slate-800">School not found</p>
        <Link href="/" className="text-sm font-semibold text-teal-700 underline">
          Back to ShikshaOS Home
        </Link>
      </div>
    );
  }

  const [notices, classes, teachers, publishedExams, studentCount] = await Promise.all([
    Notice.find({ schoolId: school._id, isPublic: true })
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(10)
      .lean(),
    ClassRoom.find({ schoolId: school._id }).sort({ numericLevel: 1 }).lean(),
    Teacher.find({ schoolId: school._id, status: "ACTIVE" }).sort({ employeeId: 1 }).lean(),
    Exam.find({ schoolId: school._id, isPublished: true }).sort({ createdAt: -1 }).lean(),
    Student.countDocuments({ schoolId: school._id, status: "ACTIVE" }),
  ]);

  const serialize = <T,>(val: T): T => JSON.parse(JSON.stringify(val));

  return (
    <PublicSchoolClient
      school={serialize(school) as never}
      notices={serialize(notices) as never}
      classes={serialize(classes) as never}
      teachers={serialize(teachers) as never}
      exams={serialize(publishedExams) as never}
      studentCount={studentCount}
    />
  );
}
