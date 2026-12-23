"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Phone,
  Mail,
  Bell,
  Users,
  Search,
  Award,
  CheckCircle2,
  Printer,
  Camera,
  ArrowLeft,
} from "lucide-react";

export interface SchoolInfo {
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

export interface NoticeItem {
  _id: string;
  title: string;
  titleBn?: string;
  category: string;
  body: string;
  publishDate: string;
  isPinned: boolean;
}

export interface ClassItem {
  _id: string;
  name: string;
  nameBn: string;
}

export interface TeacherItem {
  _id: string;
  name: string;
  nameBn?: string;
  designation: string;
  subjectSpecialty?: string;
  qualification: string;
  photoUrl?: string;
}

export interface ExamItem {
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

interface Props {
  school: SchoolInfo;
  notices: NoticeItem[];
  classes: ClassItem[];
  teachers: TeacherItem[];
  exams: ExamItem[];
  studentCount: number;
}

export function PublicSchoolClient({
  school,
  notices,
  classes,
  teachers,
  exams,
  studentCount,
}: Props) {
  const [selectedExam, setSelectedExam] = useState(exams[0]?._id || "");
  const [studentCode, setStudentCode] = useState("DMA-2026-1001");
  const [result, setResult] = useState<ResultData | null>(null);
  const [resultErr, setResultErr] = useState("");

  const [admForm, setAdmForm] = useState({
    studentName: "",
    studentNameBn: "",
    desiredClassId: classes[0]?._id || "",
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

  const lookupResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setResultErr("");
    setResult(null);
    if (!selectedExam || !studentCode.trim()) return;
    const res = await fetch(
      `/api/public/${school.slug}?examId=${encodeURIComponent(
        selectedExam
      )}&studentCode=${encodeURIComponent(studentCode.trim())}`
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
        body: JSON.stringify({ schoolSlug: school.slug, ...admForm }),
      });
      const data = await res.json();
      if (res.ok) {
        setAdmSuccess(
          `Application submitted! Tracking No: ${data.admission.applicationNo}. We will contact ${admForm.guardianPhone}.`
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur no-print">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              aria-label="Back to ShikshaOS SaaS Home"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Image
              src={school.logoUrl || "/images/emblem-dma.svg"}
              alt={`${school.name} Crest`}
              width={40}
              height={40}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl border border-slate-200 bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs sm:text-base font-extrabold text-slate-900 truncate">{school.name}</p>
              <p className="text-[10px] sm:text-[11px] text-teal-800 font-semibold truncate">
                {school.nameBn} • EIIN: {school.eiin}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="#result"
              className="hidden sm:inline-block rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Results
            </a>
            <a
              href="#admission"
              className="rounded-xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              Admission
            </a>
            <Link
              href="/login"
              className="rounded-xl bg-teal-800 px-3 py-2 text-xs font-bold text-white hover:bg-teal-900"
            >
              Login
            </Link>
          </div>
        </div>
        {/* Mobile Quick Anchor Bar */}
        <div className="sm:hidden flex items-center gap-2 overflow-x-auto no-scrollbar border-t border-slate-100 px-4 py-2 text-[11px] font-bold text-slate-700">
          <a href="#gallery" className="shrink-0 rounded-full bg-slate-100 px-3 py-1">Campus</a>
          <a href="#result" className="shrink-0 rounded-full bg-teal-50 text-teal-800 px-3 py-1">Check Result</a>
          <a href="#admission" className="shrink-0 rounded-full bg-amber-50 text-amber-900 px-3 py-1">Apply Online</a>
        </div>
      </header>

      <main>
        <section className="relative min-h-[290px] sm:h-[380px] overflow-hidden bg-teal-950 no-print flex items-end">
          <Image
            src={school.bannerUrl || "/images/hero-campus.jpg"}
            alt={`${school.name} Campus`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
          <div className="absolute inset-0 mx-auto max-w-7xl px-4 sm:px-6 flex flex-col justify-end pb-8 text-white">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <Image
                  src={school.logoUrl || "/images/emblem-dma.svg"}
                  alt={school.name}
                  width={80}
                  height={80}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border-2 border-white bg-white p-1 shadow-xl"
                />
                <div>
                  <div className="flex flex-wrap gap-2 mb-1.5">
                    <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                      EIIN: {school.eiin}
                    </span>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur">
                      {school.board} Board • Est. {school.establishedYear}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                    {school.name}
                  </h1>
                  <p className="text-sm sm:text-base text-teal-200 font-medium">{school.nameBn}</p>
                </div>
              </div>
              <div className="flex gap-3 text-center">
                <div className="rounded-2xl bg-slate-900/75 backdrop-blur px-4 py-2.5 border border-white/15">
                  <p className="text-lg font-extrabold">{studentCount}</p>
                  <p className="text-[10px] uppercase tracking-wider text-teal-200">Students</p>
                </div>
                <div className="rounded-2xl bg-slate-900/75 backdrop-blur px-4 py-2.5 border border-white/15">
                  <p className="text-lg font-extrabold">{teachers.length}</p>
                  <p className="text-[10px] uppercase tracking-wider text-teal-200">Faculty</p>
                </div>
                <div className="rounded-2xl bg-slate-900/75 backdrop-blur px-4 py-2.5 border border-white/15">
                  <p className="text-lg font-extrabold">{school.currentSession}</p>
                  <p className="text-[10px] uppercase tracking-wider text-teal-200">Session</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="border-b border-slate-200 bg-white no-print">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-700">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-teal-800" />
                {school.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-teal-800" />
                {school.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-teal-800" />
                {school.email}
              </span>
            </div>
            <span className="font-bold text-teal-800">{school.schoolType}</span>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
          <div className="grid gap-6 lg:grid-cols-12 no-print">
            <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-900 text-xl font-extrabold text-white shadow">
                    {school.principalName.charAt(0)}
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                      Principal&apos;s Message
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {school.principalName}
                    </h2>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {school.principalMessage ||
                    "Dedicated to building strong moral foundations, scientific curiosity, and excellence in board examinations."}
                </p>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-lg font-extrabold text-teal-800">{classes.length}</p>
                  <p className="text-[11px] text-slate-600">Classes</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-lg font-extrabold text-teal-800">{teachers.length}</p>
                  <p className="text-[11px] text-slate-600">Teachers</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-lg font-extrabold text-teal-800">{studentCount}</p>
                  <p className="text-[11px] text-slate-600">Students</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <Bell className="h-5 w-5 text-amber-500" />
                  Notice Board (নোটিশ বোর্ড)
                </h2>
              </div>
              <div className="space-y-3">
                {notices.map((n) => (
                  <div
                    key={n._id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-bold text-teal-900">
                        {n.category}
                      </span>
                      <span className="text-xs text-slate-600">{n.publishDate}</span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">{n.title}</h3>
                    {n.titleBn && <p className="text-xs font-medium text-teal-800">{n.titleBn}</p>}
                    <p className="mt-1 text-xs text-slate-700">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <section id="gallery" className="space-y-4 no-print">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-teal-800" />
              <h2 className="text-lg font-extrabold text-slate-900">
                Campus & Learning Environment (ক্যাম্পাস গ্যালারি)
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { img: "/images/hero-campus.jpg", title: "Green Academic Campus" },
                { img: "/images/smart-classroom.jpg", title: "Digital Smart Classroom" },
                { img: "/images/library-study.jpg", title: "Modern Library & ICT Study" },
                { img: "/images/bd-school-assembly.jpg", title: "Morning Assembly & Discipline" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group relative h-48 overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
                >
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                  <p className="absolute bottom-3 left-3.5 text-xs font-bold text-white">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section id="result" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4 no-print">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <Award className="h-5 w-5 text-teal-800" />
                  Online Exam Result & Transcript Portal (ফলাফল অনুসন্ধান)
                </h2>
                <p className="text-xs text-slate-600">
                  Enter your Student ID (e.g. DMA-2026-1001) to view official NCTB GPA marksheet.
                </p>
              </div>
              {result && (
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Marksheet
                </button>
              )}
            </div>

            <form onSubmit={lookupResult} className="grid gap-3 sm:grid-cols-3 no-print">
              <div>
                <label htmlFor="exam-select" className="sr-only">
                  Select Examination
                </label>
                <select
                  id="exam-select"
                  aria-label="Select Examination"
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {exams.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.title}
                    </option>
                  ))}
                  {exams.length === 0 && <option value="">No published exam yet</option>}
                </select>
              </div>
              <div>
                <label htmlFor="student-code-input" className="sr-only">
                  Student ID
                </label>
                <input
                  id="student-code-input"
                  aria-label="Student ID"
                  placeholder="Student ID (e.g. DMA-2026-1001)"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-900"
              >
                <Search className="h-4 w-4" />
                Check Result
              </button>
            </form>

            {resultErr && <p className="mt-3 text-xs text-red-700">{resultErr}</p>}

            {result && (
              <div className="mt-6 rounded-2xl border-2 border-slate-800 p-6 bg-white">
                <div className="text-center border-b border-slate-200 pb-3 mb-4">
                  <h3 className="text-lg font-extrabold text-slate-900">{school.name}</h3>
                  <p className="text-xs text-slate-600">
                    EIIN: {school.eiin} • {school.board} Board • Academic Transcript
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4 bg-slate-50 p-3.5 rounded-xl">
                  <div>
                    <span className="text-slate-600">Student:</span>{" "}
                    <strong className="text-slate-900">{result.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-600">ID / Roll:</span>{" "}
                    <strong>
                      {result.studentCode} (Roll {result.rollNo})
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-600">Class:</span>{" "}
                    <strong>
                      {result.className} ({result.section})
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-600">GPA / Grade:</span>{" "}
                    <strong className={result.passed ? "text-emerald-700" : "text-red-700"}>
                      {result.gpa.toFixed(2)} ({result.overallGrade})
                    </strong>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-left">
                        <th className="p-2.5 border border-slate-200">Code</th>
                        <th className="p-2.5 border border-slate-200">Subject</th>
                        <th className="p-2.5 border border-slate-200">CQ</th>
                        <th className="p-2.5 border border-slate-200">MCQ</th>
                        <th className="p-2.5 border border-slate-200">Practical</th>
                        <th className="p-2.5 border border-slate-200">Total</th>
                        <th className="p-2.5 border border-slate-200">Grade</th>
                        <th className="p-2.5 border border-slate-200">GP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.marks.map((m) => (
                        <tr key={m.subjectCode}>
                          <td className="p-2.5 border border-slate-200">{m.subjectCode}</td>
                          <td className="p-2.5 border border-slate-200 font-semibold">
                            {m.subjectName}
                          </td>
                          <td className="p-2.5 border border-slate-200">{m.cq}</td>
                          <td className="p-2.5 border border-slate-200">{m.mcq}</td>
                          <td className="p-2.5 border border-slate-200">{m.practical}</td>
                          <td className="p-2.5 border border-slate-200 font-bold">
                            {m.totalObtained}/{m.maxMarks}
                          </td>
                          <td className="p-2.5 border border-slate-200 font-bold">
                            {m.letterGrade}
                          </td>
                          <td className="p-2.5 border border-slate-200">
                            {m.gradePoint.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-12 no-print">
            <section className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 mb-4">
                <Users className="h-5 w-5 text-teal-800" />
                Faculty & Teachers
              </h2>
              <div className="space-y-3">
                {teachers.slice(0, 6).map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
                  >
                    <Image
                      src={
                        t.photoUrl ||
                        (t.name.match(/Farhana|Nusrat|Tasnim|Salma/i)
                          ? "/images/avatars/teacher-female.svg"
                          : "/images/avatars/teacher-male.svg")
                      }
                      alt={t.name}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{t.name}</p>
                      <p className="text-xs text-teal-800 font-semibold">{t.designation}</p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {t.subjectSpecialty || t.qualification}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="admission"
              className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-extrabold text-slate-900 mb-1">
                Online Admission Application (অনলাইন ভর্তি আবেদন)
              </h2>
              <p className="text-xs text-slate-600 mb-4">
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
                  aria-label="Student Full Name (English)"
                  placeholder="Student Full Name (English)*"
                  value={admForm.studentName}
                  onChange={(e) => setAdmForm({ ...admForm, studentName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  aria-label="Student Name in Bangla"
                  placeholder="শিক্ষার্থীর নাম (বাংলায়)"
                  value={admForm.studentNameBn}
                  onChange={(e) => setAdmForm({ ...admForm, studentNameBn: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <select
                  aria-label="Desired Class"
                  value={admForm.desiredClassId}
                  onChange={(e) => setAdmForm({ ...admForm, desiredClassId: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.nameBn})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Shift"
                  value={admForm.shift}
                  onChange={(e) => setAdmForm({ ...admForm, shift: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="Morning">Morning Shift</option>
                  <option value="Day">Day Shift</option>
                </select>
                <input
                  required
                  aria-label="Father's Name"
                  placeholder="Father's Name*"
                  value={admForm.fatherName}
                  onChange={(e) => setAdmForm({ ...admForm, fatherName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  required
                  aria-label="Mother's Name"
                  placeholder="Mother's Name*"
                  value={admForm.motherName}
                  onChange={(e) => setAdmForm({ ...admForm, motherName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  required
                  aria-label="Guardian Mobile"
                  placeholder="Guardian Mobile (01XXXXXXXXX)*"
                  value={admForm.guardianPhone}
                  onChange={(e) => setAdmForm({ ...admForm, guardianPhone: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  type="date"
                  aria-label="Date of Birth"
                  value={admForm.dob}
                  onChange={(e) => setAdmForm({ ...admForm, dob: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  required
                  aria-label="Present Address"
                  placeholder="Present Address*"
                  value={admForm.address}
                  onChange={(e) => setAdmForm({ ...admForm, address: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={admLoading}
                  className="sm:col-span-2 rounded-xl bg-teal-800 py-3 text-sm font-bold text-white hover:bg-teal-900 disabled:opacity-60"
                >
                  {admLoading ? "Submitting..." : "Submit Online Admission"}
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
