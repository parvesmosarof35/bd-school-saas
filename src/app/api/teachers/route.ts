import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Teacher } from "@/models/Teacher";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const teachers = await Teacher.find({ schoolId: ctx.schoolId })
      .sort({ employeeId: 1 })
      .lean();
    return NextResponse.json({ teachers });
  } catch (err) {
    console.error("Teachers GET error:", err);
    return NextResponse.json({ error: "Failed to load teachers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const count = await Teacher.countDocuments({ schoolId: ctx.schoolId });
    const employeeId = body.employeeId || `TCH-${String(count + 1).padStart(3, "0")}`;

    const teacher = await Teacher.create({
      schoolId: ctx.schoolId,
      employeeId,
      name: body.name,
      nameBn: body.nameBn || "",
      designation: body.designation || "Assistant Teacher",
      department: body.department || "Academic",
      qualification: body.qualification || "M.A / M.Sc, B.Ed",
      mpoIndexNo: body.mpoIndexNo || "",
      subjectSpecialty: body.subjectSpecialty || "",
      phone: body.phone,
      email: body.email,
      nid: body.nid || "",
      bloodGroup: body.bloodGroup || "B+",
      joiningDate: body.joiningDate || new Date().toISOString().slice(0, 10),
      monthlySalary: Number(body.monthlySalary) || 25000,
      photoUrl: body.photoUrl || "",
      status: "ACTIVE",
    });

    return NextResponse.json({ teacher }, { status: 201 });
  } catch (err) {
    console.error("Teachers POST error:", err);
    return NextResponse.json({ error: "Failed to add teacher" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await Teacher.deleteOne({ _id: id, schoolId: ctx.schoolId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Teachers DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete teacher" }, { status: 500 });
  }
}
