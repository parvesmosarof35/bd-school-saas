import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Student } from "@/models/Student";
import { Attendance } from "@/models/Attendance";
import { ExamMark } from "@/models/Exam";
import { FeeInvoice } from "@/models/Fee";
import { Homework, LeaveRequest } from "@/models/Classroom";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const { id } = await context.params;
    const student = await Student.findOne({ _id: id, schoolId: ctx.schoolId }).lean();
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (
      (ctx.user.role === "STUDENT" || ctx.user.role === "PARENT") &&
      ctx.user.studentRefId &&
      String(student._id) !== ctx.user.studentRefId
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [attendanceSheets, examResults, invoices, homeworks, leaveRequests] = await Promise.all([
      Attendance.find({
        schoolId: ctx.schoolId,
        "records.studentId": student._id,
      })
        .sort({ date: -1 })
        .limit(30)
        .lean(),
      ExamMark.find({ schoolId: ctx.schoolId, studentId: student._id })
        .sort({ updatedAt: -1 })
        .lean(),
      FeeInvoice.find({ schoolId: ctx.schoolId, studentId: student._id })
        .sort({ createdAt: -1 })
        .lean(),
      Homework.find({ schoolId: ctx.schoolId, classId: student.classId })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      LeaveRequest.find({ schoolId: ctx.schoolId, studentId: student._id })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const attendanceHistory = attendanceSheets.map((sheet) => {
      const rec = sheet.records.find((r) => String(r.studentId) === String(student._id));
      return {
        date: sheet.date,
        status: rec?.status || "PRESENT",
        remarks: rec?.remarks || "",
        takenByName: sheet.takenByName,
      };
    });

    return NextResponse.json({
      student,
      attendanceHistory,
      examResults,
      invoices,
      homeworks,
      leaveRequests,
    });
  } catch (err) {
    console.error("Student profile GET error:", err);
    return NextResponse.json({ error: "Failed to load student profile" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const { id } = await context.params;
    const body = await req.json();

    const updated = await Student.findOneAndUpdate(
      { _id: id, schoolId: ctx.schoolId },
      {
        ...(body.photoUrl !== undefined ? { photoUrl: body.photoUrl } : {}),
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.nameBn !== undefined ? { nameBn: body.nameBn } : {}),
        ...(body.guardianPhone !== undefined ? { guardianPhone: body.guardianPhone } : {}),
        ...(body.presentAddress !== undefined ? { presentAddress: body.presentAddress } : {}),
        ...(body.bloodGroup !== undefined ? { bloodGroup: body.bloodGroup } : {}),
        ...(body.waiverPercent !== undefined ? { waiverPercent: Number(body.waiverPercent) } : {}),
      },
      { new: true }
    ).lean();

    return NextResponse.json({ student: updated });
  } catch (err) {
    console.error("Student profile PATCH error:", err);
    return NextResponse.json({ error: "Failed to update student profile" }, { status: 500 });
  }
}
