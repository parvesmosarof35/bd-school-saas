"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CreditCard, Bell, Clock, GraduationCap, MessageSquare } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { formatBDT } from "@/lib/bd-grading";

interface StudentProfile {
  studentId: string;
  rollNo: number;
  name: string;
  nameBn?: string;
  classId: string;
  className: string;
  section: string;
  shift: string;
  guardianPhone: string;
}

interface Invoice {
  _id: string;
  invoiceNo: string;
  month: string;
  totalPayable: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
  receiptNo?: string;
}

interface Result {
  _id: string;
  gpa: number;
  overallGrade: string;
  totalObtained: number;
  totalMax: number;
  meritRank?: number;
  marks: Array<{
    subjectName: string;
    totalObtained: number;
    maxMarks: number;
    letterGrade: string;
    gradePoint: number;
  }>;
}

export default function StudentPortalPage() {
  const { apiFetch } = useApp();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [notices, setNotices] = useState<Array<{ _id: string; title: string; publishDate: string }>>([]);
  const [routine, setRoutine] = useState<
    Array<{ _id: string; dayOfWeek: string; startTime: string; subjectName: string; roomNo: string }>
  >([]);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/students").then((r) => r.json()),
      apiFetch("/api/fees").then((r) => r.json()),
      apiFetch("/api/exams").then((r) => r.json()),
      apiFetch("/api/notices").then((r) => r.json()),
      apiFetch("/api/academics").then((r) => r.json()),
    ]).then(async ([stData, feeData, exData, nData, acData]) => {
      const me: StudentProfile | undefined = stData.students?.[0];
      if (me) setStudent(me);
      setInvoices(feeData.invoices || []);
      setNotices(nData.notices || []);
      setRoutine(
        (acData.routine || []).filter((r: { className: string }) => !me || r.className === me.className)
      );
      if (exData.exams?.[0]?._id) {
        const rRes = await apiFetch(`/api/exams?examId=${exData.exams[0]._id}`);
        const rJson = await rRes.json();
        setResults(rJson.results || []);
      }
    });
  }, [apiFetch]);

  return (
    <DashboardShell>
      <div className="space-y-6">
        {student && (
          <div className="rounded-2xl bg-gradient-to-r from-teal-800 to-emerald-800 p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={
                  (student as { photoUrl?: string }).photoUrl ||
                  "/images/avatars/student-boy-1.svg"
                }
                alt={student.name}
                className="h-16 w-16 rounded-2xl border-2 border-white bg-white object-cover shadow"
              />
              <div>
                <h1 className="text-xl font-extrabold">{student.name}</h1>
                <p className="text-xs text-teal-100">
                  {student.nameBn} • ID: {student.studentId} • {student.className} ({student.section}) • Roll #{student.rollNo}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/classroom"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
              >
                <MessageSquare className="h-4 w-4" /> Class Homework & Discussion
              </Link>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                {student.shift} Shift
              </span>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Exam Result */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 mb-3">
              <Award className="h-5 w-5 text-teal-700" /> My Published Result
            </h2>
            {results[0] ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-4 rounded-xl bg-teal-50 p-3 text-xs font-semibold text-teal-900">
                  <span>GPA: {results[0].gpa.toFixed(2)}</span>
                  <span>Grade: {results[0].overallGrade}</span>
                  <span>
                    Total: {results[0].totalObtained}/{results[0].totalMax}
                  </span>
                  <span>Merit Rank: #{results[0].meritRank || "-"}</span>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-slate-500 border-b">
                      <th className="py-2">Subject</th>
                      <th className="py-2">Marks</th>
                      <th className="py-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {results[0].marks.map((m) => (
                      <tr key={m.subjectName}>
                        <td className="py-2 font-semibold">{m.subjectName}</td>
                        <td className="py-2">
                          {m.totalObtained}/{m.maxMarks}
                        </td>
                        <td className="py-2 font-bold text-teal-700">
                          {m.letterGrade} ({m.gradePoint.toFixed(1)})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No published marksheet found.</p>
            )}
          </div>

          {/* Tuition Fees */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 mb-3">
              <CreditCard className="h-5 w-5 text-amber-600" /> Tuition Fees & Receipts
            </h2>
            <div className="space-y-2.5">
              {invoices.map((inv) => (
                <div
                  key={inv._id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{inv.month}</p>
                    <p className="text-[11px] text-slate-500">
                      {inv.invoiceNo} {inv.receiptNo ? `• ${inv.receiptNo}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatBDT(inv.totalPayable)}</p>
                    <span
                      className={`text-[10px] font-bold ${
                        inv.status === "PAID" ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Routine & Notices */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 mb-3">
              <Clock className="h-5 w-5 text-teal-700" /> Class Routine
            </h2>
            <div className="space-y-2 text-xs">
              {routine.map((r) => (
                <div key={r._id} className="flex justify-between rounded-lg bg-slate-50 p-2.5">
                  <span className="font-semibold">
                    {r.dayOfWeek} ({r.startTime})
                  </span>
                  <span className="font-bold text-teal-800">{r.subjectName}</span>
                  <span className="text-slate-500">Room {r.roomNo}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 mb-3">
              <Bell className="h-5 w-5 text-amber-500" /> School Notices
            </h2>
            <div className="space-y-2 text-xs">
              {notices.map((n) => (
                <div key={n._id} className="rounded-lg bg-slate-50 p-2.5">
                  <p className="font-bold text-slate-900">{n.title}</p>
                  <p className="text-[11px] text-slate-500">{n.publishDate}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
