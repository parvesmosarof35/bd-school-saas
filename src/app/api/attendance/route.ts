import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Attendance } from "@/models/Attendance";
import { ClassRoom } from "@/models/Academic";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const date = req.nextUrl.searchParams.get("date");
    const classId = req.nextUrl.searchParams.get("classId");
    const section = req.nextUrl.searchParams.get("section");

    if (date && classId) {
      const sheet = await Attendance.findOne({
        schoolId: ctx.schoolId,
        date,
        classId,
        ...(section ? { section } : {}),
      }).lean();
      return NextResponse.json({ sheet });
    }

    const recent = await Attendance.find({ schoolId: ctx.schoolId })
      .sort({ date: -1, createdAt: -1 })
      .limit(20)
      .lean();
    return NextResponse.json({ history: recent });
  } catch (err) {
    console.error("Attendance GET error:", err);
    return NextResponse.json({ error: "Failed to load attendance" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const { date, classId, section, shift, records } = body;

    if (!date || !classId || !Array.isArray(records)) {
      return NextResponse.json({ error: "Invalid attendance payload" }, { status: 400 });
    }

    const cls = await ClassRoom.findOne({ _id: classId, schoolId: ctx.schoolId }).lean();
    if (!cls) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 });
    }

    const targetSection = section || cls.sections[0] || "A";

    const sheet = await Attendance.findOneAndUpdate(
      { schoolId: ctx.schoolId, date, classId: cls._id, section: targetSection },
      {
        schoolId: ctx.schoolId,
        date,
        classId: cls._id,
        className: cls.name,
        section: targetSection,
        shift: shift || "Morning",
        takenByName: ctx.user.name,
        records,
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ sheet });
  } catch (err) {
    console.error("Attendance POST error:", err);
    return NextResponse.json({ error: "Failed to save attendance" }, { status: 500 });
  }
}
