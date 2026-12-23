import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { ClassRoom, Subject, RoutineSlot } from "@/models/Academic";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const classId = req.nextUrl.searchParams.get("classId");

    const [classes, subjects, routine] = await Promise.all([
      ClassRoom.find({ schoolId: ctx.schoolId }).sort({ numericLevel: 1 }).lean(),
      Subject.find(
        classId ? { schoolId: ctx.schoolId, classId } : { schoolId: ctx.schoolId }
      )
        .sort({ code: 1 })
        .lean(),
      RoutineSlot.find(
        classId ? { schoolId: ctx.schoolId, classId } : { schoolId: ctx.schoolId }
      )
        .sort({ dayOfWeek: 1, periodNo: 1 })
        .lean(),
    ]);

    return NextResponse.json({ classes, subjects, routine });
  } catch (err) {
    console.error("Academics GET error:", err);
    return NextResponse.json({ error: "Failed to load academics" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const { type } = body;

    if (type === "class") {
      const sections = Array.isArray(body.sections)
        ? body.sections
        : String(body.sections || "A")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

      const created = await ClassRoom.create({
        schoolId: ctx.schoolId,
        name: body.name,
        nameBn: body.nameBn || body.name,
        numericLevel: Number(body.numericLevel) || 1,
        sections: sections.length ? sections : ["A"],
        shifts: body.shifts || ["Morning"],
        monthlyTuitionFee: Number(body.monthlyTuitionFee) || 1000,
        session: body.session || "2026",
      });
      return NextResponse.json({ classRoom: created }, { status: 201 });
    }

    if (type === "subject") {
      const cls = await ClassRoom.findOne({ _id: body.classId, schoolId: ctx.schoolId }).lean();
      if (!cls) {
        return NextResponse.json({ error: "Class not found" }, { status: 404 });
      }
      const cqMax = Number(body.cqMax ?? 70);
      const mcqMax = Number(body.mcqMax ?? 30);
      const practicalMax = Number(body.practicalMax ?? 0);
      const totalMax = cqMax + mcqMax + practicalMax || 100;

      const created = await Subject.create({
        schoolId: ctx.schoolId,
        classId: cls._id,
        className: cls.name,
        name: body.name,
        nameBn: body.nameBn || body.name,
        code: body.code || "101",
        cqMax,
        mcqMax,
        practicalMax,
        totalMax,
        passMark: Number(body.passMark ?? Math.ceil(totalMax * 0.33)),
        isOptional: Boolean(body.isOptional),
        teacherName: body.teacherName || "",
      });
      return NextResponse.json({ subject: created }, { status: 201 });
    }

    if (type === "routine") {
      const cls = await ClassRoom.findOne({ _id: body.classId, schoolId: ctx.schoolId }).lean();
      if (!cls) {
        return NextResponse.json({ error: "Class not found" }, { status: 404 });
      }
      const created = await RoutineSlot.create({
        schoolId: ctx.schoolId,
        classId: cls._id,
        className: cls.name,
        section: body.section || cls.sections[0] || "A",
        shift: body.shift || "Morning",
        dayOfWeek: body.dayOfWeek || "Sunday",
        periodNo: Number(body.periodNo) || 1,
        startTime: body.startTime || "08:00 AM",
        endTime: body.endTime || "08:45 AM",
        subjectName: body.subjectName,
        teacherName: body.teacherName,
        roomNo: body.roomNo || "101",
      });
      return NextResponse.json({ slot: created }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (err) {
    console.error("Academics POST error:", err);
    return NextResponse.json({ error: "Failed to save academic item" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const type = req.nextUrl.searchParams.get("type");
    const id = req.nextUrl.searchParams.get("id");
    if (!type || !id) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    if (type === "class") {
      await ClassRoom.deleteOne({ _id: id, schoolId: ctx.schoolId });
    } else if (type === "subject") {
      await Subject.deleteOne({ _id: id, schoolId: ctx.schoolId });
    } else if (type === "routine") {
      await RoutineSlot.deleteOne({ _id: id, schoolId: ctx.schoolId });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Academics DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
