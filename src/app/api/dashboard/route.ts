import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { School } from "@/models/School";
import { Student } from "@/models/Student";
import { Teacher } from "@/models/Teacher";
import { Attendance } from "@/models/Attendance";
import { FeeInvoice, LedgerEntry } from "@/models/Fee";
import { Notice } from "@/models/Notice";
import { Admission } from "@/models/Admission";
import { ClassRoom } from "@/models/Academic";
import { Exam } from "@/models/Exam";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const schoolObjectId = new mongoose.Types.ObjectId(ctx.schoolId);
    const today = new Date().toISOString().slice(0, 10);

    const [
      school,
      totalStudents,
      maleStudents,
      femaleStudents,
      totalTeachers,
      pendingAdmissions,
      classes,
      recentNotices,
      todayAttendanceDocs,
      feeStats,
      ledgerStats,
      examsCount,
      classDistribution,
    ] = await Promise.all([
      School.findById(schoolObjectId).lean(),
      Student.countDocuments({ schoolId: schoolObjectId, status: "ACTIVE" }),
      Student.countDocuments({ schoolId: schoolObjectId, status: "ACTIVE", gender: "Male" }),
      Student.countDocuments({ schoolId: schoolObjectId, status: "ACTIVE", gender: "Female" }),
      Teacher.countDocuments({ schoolId: schoolObjectId, status: "ACTIVE" }),
      Admission.countDocuments({ schoolId: schoolObjectId, status: "PENDING" }),
      ClassRoom.find({ schoolId: schoolObjectId }).sort({ numericLevel: 1 }).lean(),
      Notice.find({ schoolId: schoolObjectId }).sort({ isPinned: -1, createdAt: -1 }).limit(5).lean(),
      Attendance.find({ schoolId: schoolObjectId, date: today }).lean(),
      FeeInvoice.aggregate([
        { $match: { schoolId: schoolObjectId } },
        {
          $group: {
            _id: null,
            totalBilled: { $sum: "$totalPayable" },
            totalCollected: { $sum: "$paidAmount" },
            totalDue: { $sum: "$dueAmount" },
          },
        },
      ]),
      LedgerEntry.aggregate([
        { $match: { schoolId: schoolObjectId } },
        { $group: { _id: "$type", total: { $sum: "$amount" } } },
      ]),
      Exam.countDocuments({ schoolId: schoolObjectId }),
      Student.aggregate([
        { $match: { schoolId: schoolObjectId, status: "ACTIVE" } },
        { $group: { _id: "$className", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    let markedCount = 0;
    let presentCount = 0;
    for (const att of todayAttendanceDocs) {
      for (const r of att.records || []) {
        markedCount += 1;
        if (r.status === "PRESENT" || r.status === "LATE") {
          presentCount += 1;
        }
      }
    }

    const attendanceRate = markedCount > 0 ? Math.round((presentCount / markedCount) * 100) : 0;

    const incomeTotal = ledgerStats.find((l) => l._id === "INCOME")?.total || 0;
    const expenseTotal = ledgerStats.find((l) => l._id === "EXPENSE")?.total || 0;

    return NextResponse.json({
      school,
      stats: {
        totalStudents,
        maleStudents,
        femaleStudents,
        totalTeachers,
        pendingAdmissions,
        classesCount: classes.length,
        examsCount,
        todayAttendanceRate: attendanceRate,
        todayMarked: markedCount,
        todayPresent: presentCount,
        totalCollected: feeStats[0]?.totalCollected || 0,
        totalDue: feeStats[0]?.totalDue || 0,
        totalBilled: feeStats[0]?.totalBilled || 0,
        ledgerIncome: incomeTotal,
        ledgerExpense: expenseTotal,
      },
      recentNotices,
      classDistribution,
    });
  } catch (err) {
    console.error("Dashboard GET error:", err);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
