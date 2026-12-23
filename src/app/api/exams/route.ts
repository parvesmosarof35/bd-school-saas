import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Exam, ExamMark } from "@/models/Exam";
import { ClassRoom, Subject } from "@/models/Academic";
import { Student } from "@/models/Student";
import { calculateOverallGPA, calculateSubjectGrade } from "@/lib/bd-grading";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const examId = req.nextUrl.searchParams.get("examId");
    const classId = req.nextUrl.searchParams.get("classId");

    const exams = await Exam.find({ schoolId: ctx.schoolId }).sort({ createdAt: -1 }).lean();

    if (examId) {
      const filter: Record<string, unknown> = { schoolId: ctx.schoolId, examId };
      if (classId) filter.classId = classId;
      if (ctx.user.role === "STUDENT" && ctx.user.studentRefId) {
        filter.studentId = ctx.user.studentRefId;
      }

      const results = await ExamMark.find(filter)
        .sort({ meritRank: 1, rollNo: 1 })
        .lean();
      return NextResponse.json({ exams, results });
    }

    return NextResponse.json({ exams });
  } catch (err) {
    console.error("Exams GET error:", err);
    return NextResponse.json({ error: "Failed to load exams" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"]);
    if (error || !ctx) return error!;

    const body = await req.json();

    if (body.action === "create_exam") {
      const exam = await Exam.create({
        schoolId: ctx.schoolId,
        title: body.title,
        titleBn: body.titleBn || "",
        examType: body.examType || "HALF_YEARLY",
        session: body.session || "2026",
        startDate: body.startDate || new Date().toISOString().slice(0, 10),
        endDate: body.endDate || new Date().toISOString().slice(0, 10),
        isPublished: Boolean(body.isPublished),
      });
      return NextResponse.json({ exam }, { status: 201 });
    }

    if (body.action === "toggle_publish") {
      const exam = await Exam.findOneAndUpdate(
        { _id: body.examId, schoolId: ctx.schoolId },
        { isPublished: Boolean(body.isPublished) },
        { new: true }
      ).lean();
      return NextResponse.json({ exam });
    }

    if (body.action === "save_marks") {
      const { examId, classId, studentId, subjectMarks } = body;
      const [cls, student, subjects] = await Promise.all([
        ClassRoom.findOne({ _id: classId, schoolId: ctx.schoolId }).lean(),
        Student.findOne({ _id: studentId, schoolId: ctx.schoolId }).lean(),
        Subject.find({ schoolId: ctx.schoolId, classId }).lean(),
      ]);

      if (!cls || !student) {
        return NextResponse.json({ error: "Class or student not found" }, { status: 404 });
      }

      const subjectMap = new Map(subjects.map((s) => [String(s._id), s]));

      const computedMarks = (subjectMarks as Array<{
        subjectId: string;
        cq: number;
        mcq: number;
        practical: number;
      }>).map((m) => {
        const sub = subjectMap.get(String(m.subjectId));
        const cq = Number(m.cq || 0);
        const mcq = Number(m.mcq || 0);
        const practical = Number(m.practical || 0);
        const totalObtained = cq + mcq + practical;
        const maxMarks = sub?.totalMax || 100;
        const passMark = sub?.passMark || 33;
        const grade = calculateSubjectGrade(totalObtained, maxMarks, passMark);

        return {
          subjectId: m.subjectId,
          subjectName: sub?.name || "Subject",
          subjectCode: sub?.code || "100",
          cq,
          mcq,
          practical,
          totalObtained,
          maxMarks,
          passMark,
          letterGrade: grade.letterGrade,
          gradePoint: grade.gradePoint,
          isOptional: Boolean(sub?.isOptional),
        };
      });

      const summary = calculateOverallGPA(
        computedMarks.map((cm) => ({
          obtained: cm.totalObtained,
          maxMarks: cm.maxMarks,
          passMark: cm.passMark,
          isOptional: cm.isOptional,
        }))
      );

      const saved = await ExamMark.findOneAndUpdate(
        { schoolId: ctx.schoolId, examId, studentId: student._id },
        {
          schoolId: ctx.schoolId,
          examId,
          classId: cls._id,
          className: cls.name,
          section: student.section,
          studentId: student._id,
          studentCode: student.studentId,
          studentName: student.name,
          rollNo: student.rollNo,
          marks: computedMarks,
          totalObtained: summary.totalObtained,
          totalMax: summary.totalMax,
          gpa: summary.gpa,
          overallGrade: summary.overallGrade,
          passed: summary.passed,
        },
        { upsert: true, new: true }
      ).lean();

      // Recompute merit ranks for this exam + class
      const allClassResults = await ExamMark.find({
        schoolId: ctx.schoolId,
        examId,
        classId: cls._id,
      }).sort({ passed: -1, gpa: -1, totalObtained: -1 });

      for (let i = 0; i < allClassResults.length; i++) {
        allClassResults[i].meritRank = i + 1;
        await allClassResults[i].save();
      }

      return NextResponse.json({ markSheet: saved });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Exams POST error:", err);
    return NextResponse.json({ error: "Failed to process exam action" }, { status: 500 });
  }
}
