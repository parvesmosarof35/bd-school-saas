"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Phone,
  MapPin,
  Award,
  ClipboardCheck,
  CreditCard,
  BookOpen,
  Printer,
  Shield,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";
import { formatBDT } from "@/lib/bd-grading";

interface StudentProfileData {
  student: {
    _id: string;
    studentId: string;
    rollNo: number;
    name: string;
    nameBn?: string;
    className: string;
    section: string;
    shift: string;
    version: string;
    group: string;
    session: string;
    gender: string;
    dob: string;
    birthRegNo?: string;
    bloodGroup?: string;
    religion: string;
    fatherName: string;
    motherName: string;
    guardianPhone: string;
    presentAddress: string;
    photoUrl?: string;
    monthlyFee: number;
    waiverPercent: number;
    status: string;
  };
  attendanceHistory: Array<{
    date: string;
    status: string;
    remarks?: string;
    takenByName: string;
  }>;
  examResults: Array<{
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
  }>;
  invoices: Array<{
    _id: string;
    invoiceNo: string;
    month: string;
    totalPayable: number;
    paidAmount: number;
    dueAmount: number;
    status: string;
    receiptNo?: string;
  }>;
  homeworks: Array<{
    _id: string;
    subjectName: string;
    title: string;
    dueDate: string;
    submissions: Array<{ studentId: string; status: string; teacherFeedback?: string }>;
  }>;
  leaveRequests: Array<{
    _id: string;
    fromDate: string;
    toDate: string;
    reason: string;
    status: string;
  }>;
}

export default function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { apiFetch, user } = useApp();
  const [data, setData] = useState<StudentProfileData | null>(null);
  const [tab, setTab] = useState<"overview" | "exams" | "fees" | "classroom">("overview");

  const load = useCallback(async () => {
    const res = await apiFetch(`/api/students/${id}`);
    if (res.ok) {
      setData(await res.json());
    }
  }, [apiFetch, id]);

  useEffect(() => {
    load();
  }, [load]);

  const updatePhoto = async (url: string) => {
    await apiFetch(`/api/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoUrl: url }),
    });
    load();
  };

  if (!data) {
    return (
      <DashboardShell>
        <div className="p-8 text-center text-sm text-slate-500">Loading student profile...</div>
      </DashboardShell>
    );
  }

  const { student, attendanceHistory, examResults, invoices, homeworks, leaveRequests } = data;
  const fallbackAvatar =
    student.gender === "Female"
      ? "/images/avatars/student-girl-1.svg"
      : "/images/avatars/student-boy-1.svg";

  const presentCount = attendanceHistory.filter(
    (a) => a.status === "PRESENT" || a.status === "LATE"
  ).length;
  const attRate = attendanceHistory.length
    ? Math.round((presentCount / attendanceHistory.length) * 100)
    : 100;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between no-print">
          <Link
            href="/dashboard/students"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-teal-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Student Directory
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> Print Profile
          </button>
        </div>

        {/* Hero Profile Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-5">
              <img
                src={student.photoUrl || fallbackAvatar}
                alt={student.name}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl object-cover border-4 border-teal-100 shadow-md bg-slate-50"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-700 px-3 py-0.5 font-mono text-xs font-bold text-white">
                    {student.studentId}
                  </span>
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                    Roll #{student.rollNo}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                    {student.status}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{student.name}</h1>
                {student.nameBn && (
                  <p className="text-sm font-semibold text-teal-700">{student.nameBn}</p>
                )}
                <p className="mt-1 text-xs text-slate-600">
                  {student.className} ({student.section}) • {student.shift} Shift •{" "}
                  {student.version} Version • Group: {student.group}
                </p>
              </div>
            </div>

            {user?.role !== "STUDENT" && (
              <div className="no-print">
                <CloudinaryUpload
                  folder="students"
                  label="Change Student Photo"
                  currentUrl={student.photoUrl}
                  onUploaded={updatePhoto}
                />
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-5">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-[11px] text-slate-500 font-semibold">Attendance Rate</p>
              <p className="text-xl font-extrabold text-emerald-700">{attRate}%</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-[11px] text-slate-500 font-semibold">Latest GPA</p>
              <p className="text-xl font-extrabold text-teal-800">
                {examResults[0] ? `${examResults[0].gpa.toFixed(2)} (${examResults[0].overallGrade})` : "N/A"}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-[11px] text-slate-500 font-semibold">Monthly Tuition</p>
              <p className="text-xl font-extrabold text-slate-900">
                {formatBDT(student.monthlyFee)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-[11px] text-slate-500 font-semibold">Blood Group</p>
              <p className="text-xl font-extrabold text-rose-600">{student.bloodGroup || "O+"}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 no-print">
          {[
            { id: "overview", label: "Personal & Attendance", icon: ClipboardCheck },
            { id: "exams", label: "Exam Results & GPA", icon: Award },
            { id: "fees", label: "Fees & Receipts", icon: CreditCard },
            { id: "classroom", label: "Homework & Leaves", icon: BookOpen },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
                tab === t.id
                  ? "bg-teal-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Shield className="h-4 w-4 text-teal-700" /> Personal & Guardian Information
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-500">Father&apos;s Name</span>
                  <p className="font-bold text-slate-900">{student.fatherName}</p>
                </div>
                <div>
                  <span className="text-slate-500">Mother&apos;s Name</span>
                  <p className="font-bold text-slate-900">{student.motherName}</p>
                </div>
                <div>
                  <span className="text-slate-500">Date of Birth</span>
                  <p className="font-bold text-slate-900">{student.dob}</p>
                </div>
                <div>
                  <span className="text-slate-500">Birth Reg No</span>
                  <p className="font-bold text-slate-900">{student.birthRegNo || "N/A"}</p>
                </div>
                <div>
                  <span className="text-slate-500">Guardian Mobile</span>
                  <p className="font-bold text-teal-800 flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {student.guardianPhone}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Waiver / Scholarship</span>
                  <p className="font-bold text-emerald-700">{student.waiverPercent}%</p>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">Present Address</span>
                  <p className="font-bold text-slate-900 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-teal-700" /> {student.presentAddress}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
              <h2 className="text-sm font-extrabold text-slate-900">Recent Attendance Logs</h2>
              <div className="space-y-2">
                {attendanceHistory.map((a) => (
                  <div
                    key={a.date}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5"
                  >
                    <span>
                      <strong>{a.date}</strong> • Marked by {a.takenByName}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 font-bold ${
                        a.status === "PRESENT"
                          ? "bg-emerald-100 text-emerald-800"
                          : a.status === "ABSENT"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
                {attendanceHistory.length === 0 && (
                  <p className="text-slate-500">No attendance marked yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "exams" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            {examResults.map((ex) => (
              <div key={ex._id} className="space-y-3">
                <div className="flex flex-wrap gap-4 rounded-xl bg-teal-50 p-3 text-xs font-bold text-teal-900">
                  <span>GPA: {ex.gpa.toFixed(2)}</span>
                  <span>Grade: {ex.overallGrade}</span>
                  <span>
                    Total: {ex.totalObtained}/{ex.totalMax}
                  </span>
                  <span>Merit Rank: #{ex.meritRank || "-"}</span>
                </div>
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-left">
                      <th className="p-2 border">Subject</th>
                      <th className="p-2 border">Marks</th>
                      <th className="p-2 border">Grade</th>
                      <th className="p-2 border">GP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ex.marks.map((m) => (
                      <tr key={m.subjectName}>
                        <td className="p-2 border font-semibold">{m.subjectName}</td>
                        <td className="p-2 border">
                          {m.totalObtained}/{m.maxMarks}
                        </td>
                        <td className="p-2 border font-bold">{m.letterGrade}</td>
                        <td className="p-2 border">{m.gradePoint.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
            {examResults.length === 0 && (
              <p className="text-xs text-slate-500">No exam marksheets recorded yet.</p>
            )}
          </div>
        )}

        {tab === "fees" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5 text-xs">
            {invoices.map((inv) => (
              <div
                key={inv._id}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
              >
                <div>
                  <p className="font-bold text-slate-900">{inv.month}</p>
                  <p className="text-slate-500">
                    {inv.invoiceNo} {inv.receiptNo ? `• ${inv.receiptNo}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatBDT(inv.totalPayable)}</p>
                  <span
                    className={`font-bold ${
                      inv.status === "PAID" ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {inv.status}
                  </span>
                </div>
              </div>
            ))}
            {invoices.length === 0 && <p className="text-slate-500">No invoices found.</p>}
          </div>
        )}

        {tab === "classroom" && (
          <div className="grid gap-6 lg:grid-cols-2 text-xs">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
              <h2 className="text-sm font-extrabold text-slate-900">Class Homework</h2>
              {homeworks.map((h) => {
                const sub = h.submissions?.find((s) => s.studentId === student._id);
                return (
                  <div key={h._id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex justify-between font-bold">
                      <span>{h.title}</span>
                      <span className="text-teal-700">Due: {h.dueDate}</span>
                    </div>
                    <p className="text-slate-600 mt-0.5">{h.subjectName}</p>
                    <p className="mt-1 font-semibold text-emerald-700">
                      {sub ? `Submitted (${sub.status})` : "Pending Submission"}
                    </p>
                  </div>
                );
              })}
              {homeworks.length === 0 && <p className="text-slate-500">No homework assigned.</p>}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
              <h2 className="text-sm font-extrabold text-slate-900">Leave Applications</h2>
              {leaveRequests.map((l) => (
                <div key={l._id} className="rounded-xl bg-slate-50 p-3 flex justify-between">
                  <div>
                    <p className="font-bold">
                      {l.fromDate} → {l.toDate}
                    </p>
                    <p className="text-slate-600">{l.reason}</p>
                  </div>
                  <span className="font-bold text-teal-800">{l.status}</span>
                </div>
              ))}
              {leaveRequests.length === 0 && (
                <p className="text-slate-500">No leave requests submitted.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
