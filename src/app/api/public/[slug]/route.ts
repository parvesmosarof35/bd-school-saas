import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { School } from "@/models/School";
import { Notice } from "@/models/Notice";
import { ClassRoom } from "@/models/Academic";
import { Teacher } from "@/models/Teacher";
import { Student } from "@/models/Student";
import { Exam, ExamMark } from "@/models/Exam";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    await ensureSeeded();

    const { slug } = await context.params;
    const school = await School.findOne({ slug }).lean();
    if (!school) {
      return NextResponse.json({ error: "School not found" }, { status: 404 });
    }

    // Public result lookup
    const examId = req.nextUrl.searchParams.get("examId");
    const studentCode = req.nextUrl.searchParams.get("studentCode")?.trim();

    if (examId && studentCode) {
      const result = await ExamMark.findOne({
        schoolId: school._id,
        examId,
        studentCode: { $regex: `^${studentCode}$`, $options: "i" },
      }).lean();
      return NextResponse.json({ result });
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

    return NextResponse.json({
      school,
      notices,
      classes,
      teachers,
      publishedExams,
      studentCount,
    });
  } catch (err) {
    console.error("Public school GET error:", err);
    return NextResponse.json({ error: "Failed to load school portal" }, { status: 500 });
  }
}
