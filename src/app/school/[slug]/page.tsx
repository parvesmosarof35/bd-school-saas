"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Bell,
  Users,
  Search,
  Award,
  CheckCircle2,
  Printer,
} from "lucide-react";

interface SchoolInfo {
  _id: string;
  name: string;
  nameBn: string;
  slug: string;
  eiin: string;
  board: string;
  schoolType: string;
  establishedYear: number;
  address: string;
  phone: string;
  email: string;
  principalName: string;
  principalMessage?: string;
  logoUrl?: string;
  bannerUrl?: string;
  currentSession: string;
}

interface NoticeItem {
  _id: string;
  title: string;
  titleBn?: string;
  category: string;
  body: string;
  publishDate: string;
  isPinned: boolean;
}

interface ClassItem {
  _id: string;
  name: string;
  nameBn: string;
}

interface TeacherItem {
  _id: string;
  name: string;
  nameBn?: string;
  designation: string;
  subjectSpecialty?: string;
  qualification: string;
  photoUrl?: string;
}

interface ExamItem {
  _id: string;
  title: string;
  titleBn?: string;
}

interface ResultData {
  studentName: string;
  studentCode: string;
  className: string;
  section: string;
  rollNo: number;
  gpa: number;
  overallGrade: string;
  passed: boolean;
  totalObtained: number;
  totalMax: number;
  meritRank?: number;
  marks: Array<{
    subjectName: string;
    subjectCode: string;
    cq: number;
    mcq: number;
    practical: number;
    totalObtained: number;
    maxMarks: number;
    letterGrade: string;
    gradePoint: number;
  }>;
}

export default function PublicSchoolPage() {
  const { slug } = useParams<{ slug: string }>();
  const [school, setSchool] = useState<SchoolInfo | null>(null);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Public result lookup
  const [selectedExam, setSelectedExam] = useState("");
  const [studentCode, setStudentCode] = useState("DMA-2026-1001");
  const [result, setResult] = useState<ResultData | null>(null);
  const [resultErr, setResultErr] = useState("");

  // Online admission form
  const [admForm, setAdmForm] = useState({
    studentName: "",
    studentNameBn: "",
    desiredClassId: "",
    shift: "Morning",
    version: "Bangla",
    gender: "Male",
    dob: "2014-01-15",
    birthRegNo: "",
    fatherName: "",
    motherName: "",
    guardianPhone: "",
    previousSchool: "",
    address: "",
  });
  const [admSuccess, setAdmSuccess] = useState("");
  const [admLoading, setAdmLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/public/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        setSchool(d.school || null);
        setNotices(d.notices || []);
        setClasses(d.classes || []);
        setTeachers(d.teachers || []);
        setExams(d.publishedExams || []);
        setStudentCount(d.studentCount || 0);
        if (d.publishedExams?.[0]?._id) setSelectedExam(d.publishedExams[0]._id);
        if (d.classes?.[0]?._id) setAdmForm((p) => ({ ...p, desiredClassId: d.classes[0]._id }));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const lookupResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setResultErr("");
    setResult(null);
    if (!selectedExam || !studentCode.trim()) return;
    const res = await fetch(
      `/api/public/${slug}?examId=${encodeURIComponent(selectedExam)}&studentCode=${encodeURIComponent(
        studentCode.trim()
      )}`
    );
    const data = await res.json();
    if (!data.result) {
      setResultErr("No published result found for this Student ID in the selected exam.");
    } else {
      setResult(data.result);
    }
  };

  const submitAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdmLoading(true);
    setAdmSuccess("");
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolSlug: slug, ...admForm }),
      });
      const data = await res.json();
      if (res.ok) {
        setAdmSuccess(
          `Application submitted! Your Tracking No: ${data.admission.applicationNo}. We will contact ${admForm.guardianPhone}.`
        );
        setAdmForm((p) => ({
          ...p,
          studentName: "",
          studentNameBn: "",
          fatherName: "",
          motherName: "",
          guardianPhone: "",
          address: "",
        }));
      }
    } finally {
      setAdmLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading school portal...
      </div>
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <p className="text-lg font-bold text-slate-800">School not found</p>
        <Link href="/" className="text-sm font-semibold text-teal-700 underline">
          Back to ShikshaOS Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-teal-900 text-white no-print">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {school.logoUrl ? (
              <img
                src={school.logoUrl}
                alt={school.name}
                className="h-14 w-14 rounded-xl object-cover bg-white p-1"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/15">
                <GraduationCap className="h-8 w-8 text-amber-300" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-extrabold sm:text-2xl">{school.name}</h1>
              <p className="text-sm text-teal-100">{school.nameBn}</p>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-teal-200">
                <span>EIIN: {school.eiin}</span>
                <span>• {school.board} Board</span>
                <span>• Est. {school.establishedYear}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#result"
              className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20"
            >
              Results
            </a>
            <a
              href="#admission"
              className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Online Admission
            </a>
            <Link
              href="/login"
              className="rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-teal-900 hover:bg-slate-100"
            >
              ERP Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Info Bar */}
      <div className="border-b border-slate-200 bg-white no-print">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-teal-700" />
              {school.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-teal-700" />
              {school.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-teal-700" />
              {school.email}
            </span>
          </div>
          <div className="flex items-center gap-4 font-semibold text-teal-800">
            <span>Session: {school.currentSession}</span>
            <span>Active Students: {studentCount}</span>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
        {/* Principal Message & Notice Board */}
        <div className="grid gap-6 lg:grid-cols-12 no-print">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Principal&apos;s Message
            </span>
            <h2 className="mt-1 text-lg font-bold text-slate-900">{school.principalName}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {school.principalMessage ||
                "Dedicated to building strong moral foundations, scientific curiosity, and excellence in board examinations."}
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-lg font-extrabold text-teal-700">{classes.length}</p>
                <p className="text-[11px] text-slate-500">Classes</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-lg font-extrabold text-teal-700">{teachers.length}</p>
                <p className="text-[11px] text-slate-500">Faculty</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-lg font-extrabold text-teal-700">{studentCount}</p>
                <p className="text-[11px] text-slate-500">Students</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Bell className="h-5 w-5 text-amber-500" />
                Notice Board (নোটিশ বোর্ড)
              </h2>
            </div>
            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n._id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                      {n.category}
                    </span>
                    <span className="text-xs text-slate-500">{n.publishDate}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">{n.title}</h3>
                  {n.titleBn && <p className="text-xs font-medium text-teal-700">{n.titleBn}</p>}
                  <p className="mt-1 text-xs text-slate-600">{n.body}</p>
                </div>
              ))}
              {notices.length === 0 && (
                <p className="text-xs text-slate-500">No public notices published yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Public Result Portal */}
        <section id="result" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 no-print">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Award className="h-5 w-5 text-teal-700" />
                Online Exam Result & Transcript Portal (ফলাফল অনুসন্ধান)
              </h2>
              <p className="text-xs text-slate-500">
                Enter your Student ID (e.g. DMA-2026-1001) to view official NCTB GPA marksheet.
              </p>
            </div>
            {result && (
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Marksheet
              </button>
            )}
          </div>

          <form onSubmit={lookupResult} className="grid gap-3 sm:grid-cols-3 no-print">
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              {exams.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.title}
                </option>
              ))}
              {exams.length === 0 && <option value="">No published exam yet</option>}
            </select>
            <input
              placeholder="Student ID (e.g. DMA-2026-1001)"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
            >
              <Search className="h-4 w-4" />
              Check Result
            </button>
          </form>

          {resultErr && <p className="mt-3 text-xs text-red-600">{resultErr}</p>}

          {result && (
            <div className="mt-6 rounded-xl border border-slate-300 p-5 bg-white">
              <div className="text-center border-b border-slate-200 pb-3 mb-4">
                <h3 className="text-lg font-extrabold text-slate-900">{school.name}</h3>
                <p className="text-xs text-slate-600">
                  EIIN: {school.eiin} • {school.board} Board • Academic Transcript
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4 bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-500">Student:</span>{" "}
                  <strong className="text-slate-900">{result.studentName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">ID / Roll:</span>{" "}
                  <strong>
                    {result.studentCode} (Roll {result.rollNo})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Class:</span>{" "}
                  <strong>
                    {result.className} ({result.section})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">GPA / Grade:</span>{" "}
                  <strong className={result.passed ? "text-emerald-700" : "text-red-600"}>
                    {result.gpa.toFixed(2)} ({result.overallGrade})
                  </strong>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-left">
                      <th className="p-2 border border-slate-200">Code</th>
                      <th className="p-2 border border-slate-200">Subject</th>
                      <th className="p-2 border border-slate-200">CQ</th>
                      <th className="p-2 border border-slate-200">MCQ</th>
                      <th className="p-2 border border-slate-200">Practical</th>
                      <th className="p-2 border border-slate-200">Total</th>
                      <th className="p-2 border border-slate-200">Grade</th>
                      <th className="p-2 border border-slate-200">GP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.marks.map((m) => (
                      <tr key={m.subjectCode}>
                        <td className="p-2 border border-slate-200">{m.subjectCode}</td>
                        <td className="p-2 border border-slate-200 font-semibold">{m.subjectName}</td>
                        <td className="p-2 border border-slate-200">{m.cq}</td>
                        <td className="p-2 border border-slate-200">{m.mcq}</td>
                        <td className="p-2 border border-slate-200">{m.practical}</td>
                        <td className="p-2 border border-slate-200 font-bold">
                          {m.totalObtained}/{m.maxMarks}
                        </td>
                        <td className="p-2 border border-slate-200 font-bold">{m.letterGrade}</td>
                        <td className="p-2 border border-slate-200">{m.gradePoint.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Teachers Directory & Online Admission */}
        <div className="grid gap-6 lg:grid-cols-12 no-print">
          <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-4">
              <Users className="h-5 w-5 text-teal-700" />
              Faculty & Teachers
            </h2>
            <div className="space-y-3">
              {teachers.slice(0, 6).map((t) => (
                <div key={t._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-800 shrink-0">
                    {t.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{t.name}</p>
                    <p className="text-xs text-teal-700 font-medium">{t.designation}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {t.subjectSpecialty || t.qualification}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="admission" className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Online Admission Application (অনলাইন ভর্তি আবেদন)
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Submit your application online for session {school.currentSession}.
            </p>

            {admSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{admSuccess}</span>
              </div>
            )}

            <form onSubmit={submitAdmission} className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Student Full Name (English)*"
                value={admForm.studentName}
                onChange={(e) => setAdmForm({ ...admForm, studentName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                placeholder="শিক্ষার্থীর নাম (বাংলায়)"
                value={admForm.studentNameBn}
                onChange={(e) => setAdmForm({ ...admForm, studentNameBn: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={admForm.desiredClassId}
                onChange={(e) => setAdmForm({ ...admForm, desiredClassId: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.nameBn})
                  </option>
                ))}
              </select>
              <select
                value={admForm.shift}
                onChange={(e) => setAdmForm({ ...admForm, shift: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Morning">Morning Shift</option>
                <option value="Day">Day Shift</option>
              </select>
              <input
                required
                placeholder="Father's Name*"
                value={admForm.fatherName}
                onChange={(e) => setAdmForm({ ...admForm, fatherName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Mother's Name*"
                value={admForm.motherName}
                onChange={(e) => setAdmForm({ ...admForm, motherName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Guardian Mobile (01XXXXXXXXX)*"
                value={admForm.guardianPhone}
                onChange={(e) => setAdmForm({ ...admForm, guardianPhone: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={admForm.dob}
                onChange={(e) => setAdmForm({ ...admForm, dob: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Present Address*"
                value={admForm.address}
                onChange={(e) => setAdmForm({ ...admForm, address: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={admLoading}
                className="sm:col-span-2 rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {admLoading ? "Submitting..." : "Submit Online Admission"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
