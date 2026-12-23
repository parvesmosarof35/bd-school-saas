import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Homework, StudyMaterial, LeaveRequest, ClassMessage } from "@/models/Classroom";
import { ClassRoom } from "@/models/Academic";
import { Student } from "@/models/Student";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const classId = req.nextUrl.searchParams.get("classId");

    let studentFilterClassId = classId;
    if ((ctx.user.role === "STUDENT" || ctx.user.role === "PARENT") && ctx.user.studentRefId) {
      const me = await Student.findById(ctx.user.studentRefId).lean();
      if (me) studentFilterClassId = String(me.classId);
    }

    const hwQuery: Record<string, unknown> = { schoolId: ctx.schoolId };
    if (studentFilterClassId) hwQuery.classId = studentFilterClassId;

    const leaveQuery: Record<string, unknown> = { schoolId: ctx.schoolId };
    if ((ctx.user.role === "STUDENT" || ctx.user.role === "PARENT") && ctx.user.studentRefId) {
      leaveQuery.studentId = ctx.user.studentRefId;
    }

    const [homeworks, materials, leaveRequests, messages, classes] = await Promise.all([
      Homework.find(hwQuery).sort({ createdAt: -1 }).limit(30).lean(),
      StudyMaterial.find(
        studentFilterClassId ? { schoolId: ctx.schoolId, classId: studentFilterClassId } : { schoolId: ctx.schoolId }
      )
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      LeaveRequest.find(leaveQuery).sort({ createdAt: -1 }).limit(30).lean(),
      ClassMessage.find({ schoolId: ctx.schoolId }).sort({ createdAt: -1 }).limit(40).lean(),
      ClassRoom.find({ schoolId: ctx.schoolId }).sort({ numericLevel: 1 }).lean(),
    ]);

    return NextResponse.json({ homeworks, materials, leaveRequests, messages, classes });
  } catch (err) {
    console.error("Classroom GET error:", err);
    return NextResponse.json({ error: "Failed to load classroom collaboration" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const body = await req.json();
    const { action } = body;

    if (action === "create_homework") {
      if (!["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"].includes(ctx.user.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const cls = await ClassRoom.findOne({ _id: body.classId, schoolId: ctx.schoolId }).lean();
      if (!cls) return NextResponse.json({ error: "Class not found" }, { status: 404 });

      const hw = await Homework.create({
        schoolId: ctx.schoolId,
        classId: cls._id,
        className: cls.name,
        section: body.section || cls.sections[0] || "A",
        subjectName: body.subjectName,
        title: body.title,
        description: body.description,
        attachmentUrl: body.attachmentUrl || "",
        dueDate: body.dueDate || new Date().toISOString().slice(0, 10),
        teacherName: ctx.user.name,
      });
      return NextResponse.json({ homework: hw }, { status: 201 });
    }

    if (action === "submit_homework") {
      const hw = await Homework.findOne({ _id: body.homeworkId, schoolId: ctx.schoolId });
      if (!hw) return NextResponse.json({ error: "Homework not found" }, { status: 404 });

      let studentId = ctx.user.studentRefId;
      let studentCode = "STU-DEMO";
      let studentName = ctx.user.name;

      if (studentId) {
        const st = await Student.findById(studentId).lean();
        if (st) {
          studentCode = st.studentId;
          studentName = st.name;
        }
      } else {
        const firstSt = await Student.findOne({ schoolId: ctx.schoolId, classId: hw.classId }).lean();
        if (firstSt) {
          studentId = String(firstSt._id);
          studentCode = firstSt.studentId;
          studentName = firstSt.name;
        }
      }

      if (!studentId) {
        return NextResponse.json({ error: "No student profile linked" }, { status: 400 });
      }

      hw.submissions.push({
        studentId: studentId as never,
        studentCode,
        studentName,
        note: body.note,
        attachmentUrl: body.attachmentUrl || "",
        status: "SUBMITTED",
        submittedAt: new Date(),
      });
      await hw.save();
      return NextResponse.json({ homework: hw });
    }

    if (action === "check_submission") {
      if (!["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"].includes(ctx.user.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const hw = await Homework.findOne({ _id: body.homeworkId, schoolId: ctx.schoolId });
      if (!hw) return NextResponse.json({ error: "Homework not found" }, { status: 404 });

      const sub = hw.submissions.find((s) => String((s as { _id?: unknown })._id) === body.submissionId);
      if (sub) {
        sub.status = "CHECKED";
        sub.teacherFeedback = body.teacherFeedback || "Well done!";
        await hw.save();
      }
      return NextResponse.json({ homework: hw });
    }

    if (action === "create_material") {
      if (!["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"].includes(ctx.user.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const cls = await ClassRoom.findOne({ _id: body.classId, schoolId: ctx.schoolId }).lean();
      if (!cls) return NextResponse.json({ error: "Class not found" }, { status: 404 });

      const mat = await StudyMaterial.create({
        schoolId: ctx.schoolId,
        classId: cls._id,
        className: cls.name,
        subjectName: body.subjectName,
        title: body.title,
        materialType: body.materialType || "LECTURE_NOTE",
        description: body.description || "",
        fileUrl: body.fileUrl || "",
        uploadedBy: ctx.user.name,
      });
      return NextResponse.json({ material: mat }, { status: 201 });
    }

    if (action === "create_message") {
      const cls = body.classId
        ? await ClassRoom.findOne({ _id: body.classId, schoolId: ctx.schoolId }).lean()
        : null;

      const msg = await ClassMessage.create({
        schoolId: ctx.schoolId,
        classId: cls?._id,
        className: cls?.name || "All Classes",
        subjectName: body.subjectName || "",
        authorName: ctx.user.name,
        authorRole: ctx.user.role,
        topic: body.topic,
        message: body.message,
        attachmentUrl: body.attachmentUrl || "",
      });
      return NextResponse.json({ message: msg }, { status: 201 });
    }

    if (action === "reply_message") {
      const msg = await ClassMessage.findOne({ _id: body.messageId, schoolId: ctx.schoolId });
      if (!msg) return NextResponse.json({ error: "Thread not found" }, { status: 404 });

      msg.replies.push({
        authorName: ctx.user.name,
        authorRole: ctx.user.role,
        message: body.reply,
        createdAt: new Date(),
      });
      await msg.save();
      return NextResponse.json({ message: msg });
    }

    if (action === "request_leave") {
      let student = ctx.user.studentRefId
        ? await Student.findById(ctx.user.studentRefId).lean()
        : null;
      if (!student && body.studentId) {
        student = await Student.findOne({ _id: body.studentId, schoolId: ctx.schoolId }).lean();
      }
      if (!student) {
        student = await Student.findOne({ schoolId: ctx.schoolId }).lean();
      }
      if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

      const leave = await LeaveRequest.create({
        schoolId: ctx.schoolId,
        studentId: student._id,
        studentCode: student.studentId,
        studentName: student.name,
        className: student.className,
        section: student.section,
        fromDate: body.fromDate,
        toDate: body.toDate,
        reason: body.reason,
        status: "PENDING",
      });
      return NextResponse.json({ leave }, { status: 201 });
    }

    if (action === "review_leave") {
      if (!["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"].includes(ctx.user.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const leave = await LeaveRequest.findOneAndUpdate(
        { _id: body.leaveId, schoolId: ctx.schoolId },
        { status: body.status, reviewedBy: ctx.user.name },
        { new: true }
      ).lean();
      return NextResponse.json({ leave });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Classroom POST error:", err);
    return NextResponse.json({ error: "Failed to process classroom action" }, { status: 500 });
  }
}
