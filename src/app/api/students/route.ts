import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Student } from "@/models/Student";
import { ClassRoom } from "@/models/Academic";
import { School } from "@/models/School";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const classId = req.nextUrl.searchParams.get("classId");
    const section = req.nextUrl.searchParams.get("section");
    const q = req.nextUrl.searchParams.get("q")?.trim();

    const filter: Record<string, unknown> = { schoolId: ctx.schoolId };
    if (classId) filter.classId = classId;
    if (section) filter.section = section;
    if (ctx.user.role === "STUDENT" && ctx.user.studentRefId) {
      filter._id = ctx.user.studentRefId;
    }
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { studentId: { $regex: q, $options: "i" } },
        { guardianPhone: { $regex: q, $options: "i" } },
      ];
    }

    const students = await Student.find(filter)
      .sort({ className: 1, rollNo: 1 })
      .lean();

    return NextResponse.json({ students });
  } catch (err) {
    console.error("Students GET error:", err);
    return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const [cls, school] = await Promise.all([
      ClassRoom.findOne({ _id: body.classId, schoolId: ctx.schoolId }).lean(),
      School.findById(ctx.schoolId).lean(),
    ]);

    if (!cls || !school) {
      return NextResponse.json({ error: "Class or School not found" }, { status: 404 });
    }

    const existingCount = await Student.countDocuments({
      schoolId: ctx.schoolId,
      classId: cls._id,
    });
    const rollNo = Number(body.rollNo) || existingCount + 1;
    const prefix = (school.schoolCode || school.slug.slice(0, 3)).toUpperCase().replace(/[^A-Z0-9]/g, "");
    const studentId =
      body.studentId ||
      `${prefix}-${school.currentSession}-${String(cls.numericLevel).padStart(2, "0")}${String(
        rollNo
      ).padStart(2, "0")}-${Math.floor(10 + Math.random() * 89)}`;

    const student = await Student.create({
      schoolId: ctx.schoolId,
      studentId,
      rollNo,
      name: body.name,
      nameBn: body.nameBn || "",
      classId: cls._id,
      className: cls.name,
      section: body.section || cls.sections[0] || "A",
      shift: body.shift || "Morning",
      version: body.version || "Bangla",
      group: body.group || "General",
      session: body.session || school.currentSession || "2026",
      gender: body.gender || "Male",
      dob: body.dob || "2012-01-01",
      birthRegNo: body.birthRegNo || "",
      bloodGroup: body.bloodGroup || "O+",
      religion: body.religion || "Islam",
      fatherName: body.fatherName,
      fatherPhone: body.fatherPhone || "",
      fatherNid: body.fatherNid || "",
      motherName: body.motherName,
      motherPhone: body.motherPhone || "",
      guardianPhone: body.guardianPhone,
      guardianEmail: body.guardianEmail || "",
      presentAddress: body.presentAddress || "Dhaka, Bangladesh",
      permanentAddress: body.permanentAddress || "",
      photoUrl: body.photoUrl || "",
      monthlyFee: Number(body.monthlyFee ?? cls.monthlyTuitionFee ?? 1200),
      waiverPercent: Number(body.waiverPercent ?? 0),
      status: "ACTIVE",
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (err) {
    console.error("Students POST error:", err);
    return NextResponse.json({ error: "Failed to enroll student" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    if (!body._id) {
      return NextResponse.json({ error: "Student _id required" }, { status: 400 });
    }

    const updated = await Student.findOneAndUpdate(
      { _id: body._id, schoolId: ctx.schoolId },
      {
        name: body.name,
        nameBn: body.nameBn,
        rollNo: body.rollNo,
        section: body.section,
        shift: body.shift,
        guardianPhone: body.guardianPhone,
        monthlyFee: body.monthlyFee,
        waiverPercent: body.waiverPercent,
        status: body.status,
        photoUrl: body.photoUrl,
      },
      { new: true }
    ).lean();

    return NextResponse.json({ student: updated });
  } catch (err) {
    console.error("Students PATCH error:", err);
    return NextResponse.json({ error: "Failed to update student" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing student id" }, { status: 400 });
    }

    await Student.deleteOne({ _id: id, schoolId: ctx.schoolId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Students DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete student" }, { status: 500 });
  }
}
