import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Teacher } from "@/models/Teacher";
import { RoutineSlot, Subject } from "@/models/Academic";
import { Homework, StudyMaterial } from "@/models/Classroom";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const { id } = await context.params;
    const teacher = await Teacher.findOne({ _id: id, schoolId: ctx.schoolId }).lean();
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const [subjects, routine, homeworks, materials] = await Promise.all([
      Subject.find({ schoolId: ctx.schoolId, teacherName: teacher.name }).lean(),
      RoutineSlot.find({ schoolId: ctx.schoolId, teacherName: teacher.name })
        .sort({ dayOfWeek: 1, periodNo: 1 })
        .lean(),
      Homework.find({ schoolId: ctx.schoolId, teacherName: teacher.name })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      StudyMaterial.find({ schoolId: ctx.schoolId, uploadedBy: teacher.name })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    return NextResponse.json({ teacher, subjects, routine, homeworks, materials });
  } catch (err) {
    console.error("Teacher profile GET error:", err);
    return NextResponse.json({ error: "Failed to load teacher profile" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"]);
    if (error || !ctx) return error!;

    const { id } = await context.params;
    const body = await req.json();

    const updated = await Teacher.findOneAndUpdate(
      { _id: id, schoolId: ctx.schoolId },
      {
        ...(body.photoUrl !== undefined ? { photoUrl: body.photoUrl } : {}),
        ...(body.designation !== undefined ? { designation: body.designation } : {}),
        ...(body.qualification !== undefined ? { qualification: body.qualification } : {}),
        ...(body.subjectSpecialty !== undefined ? { subjectSpecialty: body.subjectSpecialty } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.monthlySalary !== undefined ? { monthlySalary: Number(body.monthlySalary) } : {}),
      },
      { new: true }
    ).lean();

    return NextResponse.json({ teacher: updated });
  } catch (err) {
    console.error("Teacher profile PATCH error:", err);
    return NextResponse.json({ error: "Failed to update teacher profile" }, { status: 500 });
  }
}
