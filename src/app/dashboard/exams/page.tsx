"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Award, Printer, Edit3, X, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";

interface ExamItem {
  _id: string;
  title: string;
  titleBn?: string;
  examType: string;
  session: string;
  startDate: string;
  isPublished: boolean;
}

interface ClassOption {
  _id: string;
  name: string;
}

interface SubjectOption {
  _id: string;
  classId: string;
  name: string;
  code: string;
  cqMax: number;
  mcqMax: number;
  practicalMax: number;
  totalMax: number;
}

interface StudentOption {
  _id: string;
  studentId: string;
  rollNo: number;
  name: string;
  classId: string;
}

interface MarkSheet {
  _id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  className: string;
  section: string;
  rollNo: number;
  totalObtained: number;
  totalMax: number;
  gpa: number;
  overallGrade: string;
  passed: boolean;
  meritRank?: number;
  marks: Array<{
    subjectId: string;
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

export default function ExamsPage() {
  const { apiFetch, activeSchoolId, user } = useApp();
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [results, setResults] = useState<MarkSheet[]>([]);

  const [selectedExam, setSelectedExam] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [showCreateExam, setShowCreateExam] = useState(false);
  const [examForm, setExamForm] = useState({
    title: "",
    titleBn: "",
    examType: "HALF_YEARLY",
    startDate: new Date().toISOString().slice(0, 10),
  });

  // Marks entry modal
  const [entryStudent, setEntryStudent] = useState<StudentOption | null>(null);
  const [markInputs, setMarkInputs] = useState<
    Array<{ subjectId: string; name: string; cq: number; mcq: number; practical: number }>
  >([]);

  // Printable Transcript / Admit Card
  const [printTranscript, setPrintTranscript] = useState<MarkSheet | null>(null);

  const loadBase = useCallback(async () => {
    const [exRes, acRes] = await Promise.all([
      apiFetch("/api/exams"),
      apiFetch("/api/academics"),
    ]);
    const ex = await exRes.json();
    const ac = await acRes.json();
    setExams(ex.exams || []);
    setClasses(ac.classes || []);
    setSubjects(ac.subjects || []);
    if (ex.exams?.[0]?._id) setSelectedExam((p) => p || ex.exams[0]._id);
    if (ac.classes?.[0]?._id) setSelectedClass((p) => p || ac.classes[0]._id);
  }, [apiFetch]);

  useEffect(() => {
    loadBase();
  }, [loadBase, activeSchoolId]);

  const loadResults = useCallback(async () => {
    if (!selectedExam || !selectedClass) return;
    const [exRes, stRes] = await Promise.all([
      apiFetch(`/api/exams?examId=${selectedExam}&classId=${selectedClass}`),
      apiFetch(`/api/students?classId=${selectedClass}`),
    ]);
    const ex = await exRes.json();
    const st = await stRes.json();
    setResults(ex.results || []);
    setStudents(st.students || []);
  }, [apiFetch, selectedExam, selectedClass]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const createExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_exam", ...examForm, isPublished: true }),
    });
    if (res.ok) {
      const d = await res.json();
      setShowCreateExam(false);
      setExamForm({ title: "", titleBn: "", examType: "HALF_YEARLY", startDate: new Date().toISOString().slice(0, 10) });
      await loadBase();
      if (d.exam?._id) setSelectedExam(d.exam._id);
    }
  };

  const togglePublish = async (ex: ExamItem) => {
    await apiFetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_publish",
        examId: ex._id,
        isPublished: !ex.isPublished,
      }),
    });
    loadBase();
  };

  const openMarksEntry = (st: StudentOption) => {
    const classSubjects = subjects.filter((s) => s.classId === selectedClass);
    const existing = results.find((r) => r.studentId === st._id);
    setEntryStudent(st);
    setMarkInputs(
      classSubjects.map((sub) => {
        const prev = existing?.marks.find((m) => m.subjectId === sub._id);
        return {
          subjectId: sub._id,
          name: `${sub.name} (${sub.code})`,
          cq: prev?.cq ?? 0,
          mcq: prev?.mcq ?? 0,
          practical: prev?.practical ?? 0,
        };
      })
    );
  };

  const saveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryStudent) return;
    const res = await apiFetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_marks",
        examId: selectedExam,
        classId: selectedClass,
        studentId: entryStudent._id,
        subjectMarks: markInputs,
      }),
    });
    if (res.ok) {
      setEntryStudent(null);
      loadResults();
    }
  };

  const activeExamObj = exams.find((x) => x._id === selectedExam);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Exams, NCTB Marks Entry & GPA Results
            </h1>
            <p className="text-xs text-slate-500">
              Enter CQ + MCQ + Practical marks with automatic Bangladesh Board GPA & Merit Ranking.
            </p>
          </div>
          <button
            onClick={() => setShowCreateExam(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Create Exam
          </button>
        </div>

        {/* Selector Bar */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 no-print">
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm min-w-[240px]"
          >
            {exams.map((ex) => (
              <option key={ex._id} value={ex._id}>
                {ex.title} ({ex.isPublished ? "Published" : "Draft"})
              </option>
            ))}
          </select>

          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          {activeExamObj && (
            <button
              onClick={() => togglePublish(activeExamObj)}
              className={`ml-auto inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                activeExamObj.isPublished
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {activeExamObj.isPublished ? "Published to Portal" : "Publish Result"}
            </button>
          )}
        </div>

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden no-print">
          {students.map((st) => {
            const res = results.find((r) => r.studentId === st._id);
            return (
              <div key={st._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      #{st.rollNo} • {st.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">{st.studentId}</p>
                  </div>
                  {res && (
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 font-extrabold text-teal-800">
                      GPA {res.gpa.toFixed(2)} ({res.overallGrade})
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openMarksEntry(st)}
                    className="flex-1 rounded-xl border border-slate-300 py-2 font-bold text-slate-700"
                  >
                    Enter Marks
                  </button>
                  {res && (
                    <button
                      onClick={() => setPrintTranscript(res)}
                      className="flex-1 rounded-xl bg-teal-700 py-2 font-bold text-white"
                    >
                      Marksheet
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabulation & Student Marks List */}
        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm no-print">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5">Roll</th>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Total Marks</th>
                <th className="p-3.5">GPA</th>
                <th className="p-3.5">Grade</th>
                <th className="p-3.5">Merit</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((st) => {
                const res = results.find((r) => r.studentId === st._id);
                return (
                  <tr key={st._id}>
                    <td className="p-3.5 font-bold">#{st.rollNo}</td>
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900">{st.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{st.studentId}</p>
                    </td>
                    <td className="p-3.5 font-semibold">
                      {res ? `${res.totalObtained} / ${res.totalMax}` : "Not entered"}
                    </td>
                    <td className="p-3.5 font-extrabold text-teal-800">
                      {res ? res.gpa.toFixed(2) : "—"}
                    </td>
                    <td className="p-3.5">
                      {res ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            res.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {res.overallGrade}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-3.5 font-bold">
                      {res?.meritRank ? `#${res.meritRank}` : "—"}
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => openMarksEntry(st)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-teal-700" /> Enter Marks
                      </button>
                      {res && (
                        <button
                          onClick={() => setPrintTranscript(res)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800"
                        >
                          <Award className="h-3.5 w-3.5" /> Marksheet
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Create Exam Modal */}
        {showCreateExam && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b mb-4">
                <h2 className="text-base font-bold">Create New Examination</h2>
                <button onClick={() => setShowCreateExam(false)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={createExam} className="space-y-3">
                <input
                  required
                  placeholder="Exam Title (e.g. Annual Examination 2026)"
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="বাংলা শিরোনাম (বার্ষিক পরীক্ষা ২০২৬)"
                  value={examForm.titleBn}
                  onChange={(e) => setExamForm({ ...examForm, titleBn: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={examForm.examType}
                  onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="HALF_YEARLY">Half-Yearly (অর্ধ-বার্ষিক)</option>
                  <option value="ANNUAL">Annual (বার্ষিক)</option>
                  <option value="PRE_TEST">Pre-Test (প্রাক-নির্বাচনী)</option>
                  <option value="TEST">Test Exam (নির্বাচনী)</option>
                  <option value="MODEL_TEST">Model Test</option>
                </select>
                <input
                  type="date"
                  value={examForm.startDate}
                  onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white">
                  Create Exam
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Marks Entry Modal */}
        {entryStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b mb-4">
                <div>
                  <h2 className="text-base font-bold">Marks Entry — {entryStudent.name}</h2>
                  <p className="text-xs text-slate-500">
                    Roll #{entryStudent.rollNo} • {entryStudent.studentId}
                  </p>
                </div>
                <button onClick={() => setEntryStudent(null)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              {markInputs.length === 0 ? (
                <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl">
                  No subjects configured for this class yet. Add subjects in Academics & Classes first.
                </p>
              ) : (
                <form onSubmit={saveMarks} className="space-y-3">
                  <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-slate-500 px-2">
                    <span className="col-span-6">Subject</span>
                    <span className="col-span-2">CQ</span>
                    <span className="col-span-2">MCQ</span>
                    <span className="col-span-2">Prac</span>
                  </div>
                  {markInputs.map((m, idx) => (
                    <div key={m.subjectId} className="grid grid-cols-12 gap-2 items-center">
                      <span className="col-span-6 text-xs font-semibold text-slate-900">
                        {m.name}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={m.cq}
                        onChange={(e) =>
                          setMarkInputs((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, cq: Number(e.target.value) } : it
                            )
                          )
                        }
                        className="col-span-2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={m.mcq}
                        onChange={(e) =>
                          setMarkInputs((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, mcq: Number(e.target.value) } : it
                            )
                          )
                        }
                        className="col-span-2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={m.practical}
                        onChange={(e) =>
                          setMarkInputs((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, practical: Number(e.target.value) } : it
                            )
                          )
                        }
                        className="col-span-2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                  <button className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
                    Calculate NCTB GPA & Save
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Printable Academic Transcript */}
        {printTranscript && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-4 no-print">
                <span className="text-xs font-bold text-slate-500">Official Academic Transcript</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print Marksheet
                  </button>
                  <button onClick={() => setPrintTranscript(null)}>
                    <X className="h-5 w-5 text-slate-500" />
                  </button>
                </div>
              </div>

              <div className="border-2 border-slate-800 p-6 rounded-xl">
                <div className="text-center border-b-2 border-slate-800 pb-4 mb-4">
                  <h2 className="text-xl font-extrabold uppercase text-slate-900">
                    {user?.schoolName || "Dhaka Model Academy"}
                  </h2>
                  <p className="text-xs font-semibold text-slate-600">
                    {activeExamObj?.title} • ACADEMIC TRANSCRIPT (নম্বরপত্র)
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-lg mb-4">
                  <p>
                    Name: <strong>{printTranscript.studentName}</strong>
                  </p>
                  <p>
                    ID: <strong className="font-mono">{printTranscript.studentCode}</strong>
                  </p>
                  <p>
                    Roll No: <strong>#{printTranscript.rollNo}</strong>
                  </p>
                  <p>
                    Class: <strong>{printTranscript.className}</strong>
                  </p>
                  <p>
                    Section: <strong>{printTranscript.section}</strong>
                  </p>
                  <p>
                    Merit Rank: <strong>#{printTranscript.meritRank || "-"}</strong>
                  </p>
                </div>

                <table className="w-full text-xs border-collapse mb-4">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="p-2 border border-slate-300 text-left">Code</th>
                      <th className="p-2 border border-slate-300 text-left">Subject</th>
                      <th className="p-2 border border-slate-300">CQ</th>
                      <th className="p-2 border border-slate-300">MCQ</th>
                      <th className="p-2 border border-slate-300">Prac</th>
                      <th className="p-2 border border-slate-300">Total</th>
                      <th className="p-2 border border-slate-300">Grade</th>
                      <th className="p-2 border border-slate-300">GP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printTranscript.marks.map((m) => (
                      <tr key={m.subjectCode}>
                        <td className="p-2 border border-slate-300">{m.subjectCode}</td>
                        <td className="p-2 border border-slate-300 font-semibold">{m.subjectName}</td>
                        <td className="p-2 border border-slate-300 text-center">{m.cq}</td>
                        <td className="p-2 border border-slate-300 text-center">{m.mcq}</td>
                        <td className="p-2 border border-slate-300 text-center">{m.practical}</td>
                        <td className="p-2 border border-slate-300 text-center font-bold">
                          {m.totalObtained}/{m.maxMarks}
                        </td>
                        <td className="p-2 border border-slate-300 text-center font-bold">
                          {m.letterGrade}
                        </td>
                        <td className="p-2 border border-slate-300 text-center">
                          {m.gradePoint.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex flex-wrap justify-between items-center bg-teal-50 border border-teal-200 p-3 rounded-lg text-xs">
                  <span>
                    Grand Total:{" "}
                    <strong>
                      {printTranscript.totalObtained} / {printTranscript.totalMax}
                    </strong>
                  </span>
                  <span>
                    GPA: <strong className="text-base text-teal-900">{printTranscript.gpa.toFixed(2)}</strong>
                  </span>
                  <span>
                    Result:{" "}
                    <strong className={printTranscript.passed ? "text-emerald-700" : "text-rose-700"}>
                      {printTranscript.passed ? `PASSED (${printTranscript.overallGrade})` : "FAILED"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
