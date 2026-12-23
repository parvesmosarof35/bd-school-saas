"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, BookOpen, Clock } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { formatBDT } from "@/lib/bd-grading";

interface ClassItem {
  _id: string;
  name: string;
  nameBn: string;
  numericLevel: number;
  sections: string[];
  monthlyTuitionFee: number;
}

interface SubjectItem {
  _id: string;
  classId: string;
  className: string;
  name: string;
  nameBn: string;
  code: string;
  cqMax: number;
  mcqMax: number;
  practicalMax: number;
  totalMax: number;
  passMark: number;
  isOptional: boolean;
  teacherName?: string;
}

interface RoutineItem {
  _id: string;
  className: string;
  section: string;
  dayOfWeek: string;
  periodNo: number;
  startTime: string;
  endTime: string;
  subjectName: string;
  teacherName: string;
  roomNo: string;
}

export default function AcademicsPage() {
  const { apiFetch, activeSchoolId } = useApp();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [routine, setRoutine] = useState<RoutineItem[]>([]);
  const [tab, setTab] = useState<"classes" | "subjects" | "routine">("classes");

  const [clsForm, setClsForm] = useState({
    name: "",
    nameBn: "",
    numericLevel: "6",
    sections: "A, B",
    monthlyTuitionFee: "1200",
  });

  const [subForm, setSubForm] = useState({
    classId: "",
    name: "",
    nameBn: "",
    code: "101",
    cqMax: "70",
    mcqMax: "30",
    practicalMax: "0",
    isOptional: false,
    teacherName: "",
  });

  const [rtForm, setRtForm] = useState({
    classId: "",
    section: "A",
    dayOfWeek: "Sunday",
    periodNo: "1",
    startTime: "08:00 AM",
    endTime: "08:45 AM",
    subjectName: "",
    teacherName: "",
    roomNo: "101",
  });

  const load = useCallback(async () => {
    const res = await apiFetch("/api/academics");
    const d = await res.json();
    setClasses(d.classes || []);
    setSubjects(d.subjects || []);
    setRoutine(d.routine || []);
    if (d.classes?.[0]?._id) {
      setSubForm((p) => (p.classId ? p : { ...p, classId: d.classes[0]._id }));
      setRtForm((p) => (p.classId ? p : { ...p, classId: d.classes[0]._id }));
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const addClass = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "class", ...clsForm }),
    });
    setClsForm({ name: "", nameBn: "", numericLevel: "6", sections: "A, B", monthlyTuitionFee: "1200" });
    load();
  };

  const addSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "subject", ...subForm }),
    });
    setSubForm((p) => ({ ...p, name: "", nameBn: "", code: "102" }));
    load();
  };

  const addRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "routine", ...rtForm }),
    });
    setRtForm((p) => ({ ...p, subjectName: "", teacherName: "" }));
    load();
  };

  const removeItem = async (type: string, id: string) => {
    await apiFetch(`/api/academics?type=${type}&id=${id}`, { method: "DELETE" });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Academics, Classes & Routine</h1>
            <p className="text-xs text-slate-500">
              Configure classes, NCTB CQ/MCQ/Practical subjects, and Sunday–Thursday routine.
            </p>
          </div>
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
            {(["classes", "subjects", "routine"] as const).map((tKey) => (
              <button
                key={tKey}
                onClick={() => setTab(tKey)}
                className={`rounded-lg px-3.5 py-1.5 capitalize ${
                  tab === tKey ? "bg-teal-700 text-white" : "text-slate-600"
                }`}
              >
                {tKey}
              </button>
            ))}
          </div>
        </div>

        {tab === "classes" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={addClass}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
            >
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="h-4 w-4 text-teal-700" /> Add Class
              </h2>
              <input
                required
                placeholder="Class Name (e.g. Class 5)"
                value={clsForm.name}
                onChange={(e) => setClsForm({ ...clsForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                placeholder="বাংলা নাম (e.g. পঞ্চম শ্রেণি)"
                value={clsForm.nameBn}
                onChange={(e) => setClsForm({ ...clsForm, nameBn: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Level (1-12)"
                  value={clsForm.numericLevel}
                  onChange={(e) => setClsForm({ ...clsForm, numericLevel: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Monthly Fee ৳"
                  value={clsForm.monthlyTuitionFee}
                  onChange={(e) => setClsForm({ ...clsForm, monthlyTuitionFee: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                placeholder="Sections (comma-separated: A, B)"
                value={clsForm.sections}
                onChange={(e) => setClsForm({ ...clsForm, sections: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white hover:bg-teal-800">
                Save Class
              </button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Class</th>
                    <th className="p-3.5">Sections</th>
                    <th className="p-3.5">Monthly Tuition</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classes.map((c) => (
                    <tr key={c._id}>
                      <td className="p-3.5">
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-slate-500">{c.nameBn}</p>
                      </td>
                      <td className="p-3.5">{c.sections.join(", ")}</td>
                      <td className="p-3.5 font-semibold text-teal-700">
                        {formatBDT(c.monthlyTuitionFee)}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => removeItem("class", c._id)}
                          className="text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-4 w-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "subjects" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={addSubject}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
            >
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-teal-700" /> Add NCTB Subject
              </h2>
              <select
                value={subForm.classId}
                onChange={(e) => setSubForm({ ...subForm, classId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  placeholder="Code"
                  value={subForm.code}
                  onChange={(e) => setSubForm({ ...subForm, code: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Subject Name"
                  value={subForm.name}
                  onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                  className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  placeholder="CQ Max"
                  value={subForm.cqMax}
                  onChange={(e) => setSubForm({ ...subForm, cqMax: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="MCQ Max"
                  value={subForm.mcqMax}
                  onChange={(e) => setSubForm({ ...subForm, mcqMax: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Practical"
                  value={subForm.practicalMax}
                  onChange={(e) => setSubForm({ ...subForm, practicalMax: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={subForm.isOptional}
                  onChange={(e) => setSubForm({ ...subForm, isOptional: e.target.checked })}
                />
                4th / Optional Subject (GP &gt; 2.0 bonus)
              </label>
              <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white hover:bg-teal-800">
                Save Subject
              </button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Class</th>
                    <th className="p-3">Code</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">CQ / MCQ / Prac</th>
                    <th className="p-3">Total (Pass)</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subjects.map((s) => (
                    <tr key={s._id}>
                      <td className="p-3 font-semibold">{s.className}</td>
                      <td className="p-3">{s.code}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {s.name}{" "}
                        {s.isOptional && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                            4th
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {s.cqMax} / {s.mcqMax} / {s.practicalMax}
                      </td>
                      <td className="p-3">
                        {s.totalMax} ({s.passMark})
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => removeItem("subject", s._id)}
                          className="text-rose-600"
                        >
                          <Trash2 className="h-4 w-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "routine" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={addRoutine}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
            >
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal-700" /> Add Class Routine Slot
              </h2>
              <select
                value={rtForm.classId}
                onChange={(e) => setRtForm({ ...rtForm, classId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={rtForm.dayOfWeek}
                  onChange={(e) => setRtForm({ ...rtForm, dayOfWeek: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Section (e.g. Science-A)"
                  value={rtForm.section}
                  onChange={(e) => setRtForm({ ...rtForm, section: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Start (08:00 AM)"
                  value={rtForm.startTime}
                  onChange={(e) => setRtForm({ ...rtForm, startTime: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="End (08:45 AM)"
                  value={rtForm.endTime}
                  onChange={(e) => setRtForm({ ...rtForm, endTime: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                required
                placeholder="Subject Name"
                value={rtForm.subjectName}
                onChange={(e) => setRtForm({ ...rtForm, subjectName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Teacher Name"
                  value={rtForm.teacherName}
                  onChange={(e) => setRtForm({ ...rtForm, teacherName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Room No"
                  value={rtForm.roomNo}
                  onChange={(e) => setRtForm({ ...rtForm, roomNo: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white hover:bg-teal-800">
                Save Slot
              </button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Day & Time</th>
                    <th className="p-3">Class / Sec</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Teacher</th>
                    <th className="p-3">Room</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {routine.map((r) => (
                    <tr key={r._id}>
                      <td className="p-3">
                        <p className="font-bold text-slate-900">{r.dayOfWeek}</p>
                        <p className="text-slate-500">
                          {r.startTime} – {r.endTime}
                        </p>
                      </td>
                      <td className="p-3">
                        {r.className} ({r.section})
                      </td>
                      <td className="p-3 font-bold text-teal-800">{r.subjectName}</td>
                      <td className="p-3">{r.teacherName}</td>
                      <td className="p-3">{r.roomNo}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => removeItem("routine", r._id)}
                          className="text-rose-600"
                        >
                          <Trash2 className="h-4 w-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
