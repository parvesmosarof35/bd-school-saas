import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { requireApiAuth } from "@/lib/api-guard";
import { Admission } from "@/models/Admission";
import { ClassRoom } from "@/models/Academic";
import { School } from "@/models/School";
import { Student } from "@/models/Student";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const admissions = await Admission.find({ schoolId: ctx.schoolId })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ admissions });
  } catch (err) {
    console.error("Admissions GET error:", err);
    return NextResponse.json({ error: "Failed to load admissions" }, { status: 500 });
  }
}

// Public online admission submission
export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const school = body.schoolSlug
      ? await School.findOne({ slug: body.schoolSlug }).lean()
      : await School.findById(body.schoolId).lean();

    if (!school) {
      return NextResponse.json({ error: "School not found" }, { status: 404 });
    }

    const cls = await ClassRoom.findOne({ _id: body.desiredClassId, schoolId: school._id }).lean();
    if (!cls) {
      return NextResponse.json({ error: "Selected class not found" }, { status: 404 });
    }

    const count = await Admission.countDocuments({ schoolId: school._id });
    const applicationNo = `ADM-${school.currentSession}-${String(count + 1).padStart(4, "0")}`;

    const admission = await Admission.create({
      schoolId: school._id,
      applicationNo,
      studentName: body.studentName,
      studentNameBn: body.studentNameBn || "",
      desiredClassId: cls._id,
      desiredClassName: cls.name,
      shift: body.shift || "Morning",
      version: body.version || "Bangla",
      gender: body.gender || "Male",
      dob: body.dob || "2014-01-01",
      birthRegNo: body.birthRegNo || "",
      bloodGroup: body.bloodGroup || "O+",
      religion: body.religion || "Islam",
      fatherName: body.fatherName,
      motherName: body.motherName,
      guardianPhone: body.guardianPhone,
      email: body.email || "",
      previousSchool: body.previousSchool || "",
      address: body.address || "Dhaka, Bangladesh",
      photoUrl: body.photoUrl || "",
      status: "PENDING",
    });

    return NextResponse.json({ admission }, { status: 201 });
  } catch (err) {
    console.error("Admissions POST error:", err);
    return NextResponse.json({ error: "Failed to submit admission" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const { id, status } = body;

    const admission = await Admission.findOne({ _id: id, schoolId: ctx.schoolId });
    if (!admission) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (status === "APPROVED" && admission.status !== "APPROVED") {
      const [cls, school] = await Promise.all([
        ClassRoom.findById(admission.desiredClassId).lean(),
        School.findById(ctx.schoolId).lean(),
      ]);

      const classCount = await Student.countDocuments({
        schoolId: ctx.schoolId,
        classId: admission.desiredClassId,
      });
      const rollNo = classCount + 1;
      const prefix = (school?.schoolCode || school?.slug.slice(0, 3) || "SCH")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
      const studentId = `${prefix}-${school?.currentSession || "2026"}-${String(
        cls?.numericLevel || 6
      ).padStart(2, "0")}${String(rollNo).padStart(2, "0")}-${Math.floor(10 + Math.random() * 89)}`;

      await Student.create({
        schoolId: ctx.schoolId,
        studentId,
        rollNo,
        name: admission.studentName,
        nameBn: admission.studentNameBn,
        classId: admission.desiredClassId,
        className: admission.desiredClassName,
        section: cls?.sections?.[0] || "A",
        shift: admission.shift,
        version: admission.version,
        group: "General",
        session: school?.currentSession || "2026",
        gender: admission.gender,
        dob: admission.dob,
        birthRegNo: admission.birthRegNo,
        bloodGroup: admission.bloodGroup,
        religion: admission.religion,
        fatherName: admission.fatherName,
        motherName: admission.motherName,
        guardianPhone: admission.guardianPhone,
        guardianEmail: admission.email,
        presentAddress: admission.address,
        photoUrl: admission.photoUrl,
        monthlyFee: cls?.monthlyTuitionFee || 1200,
        status: "ACTIVE",
      });
    }

    admission.status = status;
    await admission.save();

    return NextResponse.json({ admission });
  } catch (err) {
    console.error("Admissions PATCH error:", err);
    return NextResponse.json({ error: "Failed to update admission" }, { status: 500 });
  }
}
