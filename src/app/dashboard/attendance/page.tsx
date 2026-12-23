"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";

interface ClassOption {
  _id: string;
  name: string;
  sections: string[];
}

interface StudentItem {
  _id: string;
  studentId: string;
  rollNo: number;
  name: string;
  section: string;
}

interface AttendanceRecord {
  studentId: string;
  studentCode: string;
  rollNo: number;
  studentName: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "LEAVE";
  remarks?: string;
}

interface HistoryItem {
  _id: string;
  date: string;
  className: string;
  section: string;
  takenByName: string;
  records: AttendanceRecord[];
}

export default function AttendancePage() {
  const { apiFetch, activeSchoolId } = useApp();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [savedMsg, setSavedMsg] = useState("");

  const loadMeta = useCallback(async () => {
    const [acRes, histRes] = await Promise.all([
      apiFetch("/api/academics"),
      apiFetch("/api/attendance"),
    ]);
    const ac = await acRes.json();
    const h = await histRes.json();
    setClasses(ac.classes || []);
    setHistory(h.history || []);
    if (ac.classes?.[0]?._id) {
      setClassId((prev) => prev || ac.classes[0]._id);
      setSection((prev) => prev || ac.classes[0].sections?.[0] || "A");
    }
  }, [apiFetch]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta, activeSchoolId]);

  const loadSheet = useCallback(async () => {
    if (!classId || !date) return;
    const [sheetRes, stRes] = await Promise.all([
      apiFetch(`/api/attendance?date=${date}&classId=${classId}&section=${encodeURIComponent(section)}`),
      apiFetch(`/api/students?classId=${classId}${section ? `&section=${encodeURIComponent(section)}` : ""}`),
    ]);
    const sheetData = await sheetRes.json();
    const stData = await stRes.json();

    if (sheetData.sheet?.records?.length) {
      setRecords(sheetData.sheet.records);
    } else {
      const students: StudentItem[] = stData.students || [];
      setRecords(
        students.map((s) => ({
          studentId: s._id,
          studentCode: s.studentId,
          rollNo: s.rollNo,
          studentName: s.name,
          status: "PRESENT",
          remarks: "",
        }))
      );
    }
  }, [apiFetch, classId, section, date]);

  useEffect(() => {
    loadSheet();
  }, [loadSheet]);

  const saveAttendance = async () => {
    setSavedMsg("");
    const res = await apiFetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, classId, section, records }),
    });
    if (res.ok) {
      setSavedMsg("Attendance saved successfully!");
      loadMeta();
    }
  };

  const selectedClass = classes.find((c) => c._id === classId);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Daily Attendance (হাজিরা)</h1>
            <p className="text-xs text-slate-500">
              Mark class-wise & section-wise student attendance and review daily history.
            </p>
          </div>
          {savedMsg && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {savedMsg}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={classId}
            onChange={(e) => {
              const cls = classes.find((c) => c._id === e.target.value);
              setClassId(e.target.value);
              setSection(cls?.sections?.[0] || "A");
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {(selectedClass?.sections || ["A"]).map((sec) => (
              <option key={sec} value={sec}>
                Section {sec}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              setRecords((prev) => prev.map((r) => ({ ...r, status: "PRESENT" })))
            }
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={saveAttendance}
            disabled={records.length === 0}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> Save Attendance
          </button>
        </div>

        {/* Mobile Touch Attendance Cards */}
        <div className="space-y-3 md:hidden">
          {records.map((rec, idx) => (
            <div key={rec.studentId} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    #{rec.rollNo} • {rec.studentName}
                  </p>
                  <p className="font-mono text-[11px] text-teal-800">{rec.studentCode}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(["PRESENT", "ABSENT", "LATE", "LEAVE"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      setRecords((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, status: st } : item))
                      )
                    }
                    className={`rounded-xl py-2 text-[10px] font-bold border ${
                      rec.status === st
                        ? st === "PRESENT"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : st === "ABSENT"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-amber-500 text-white border-amber-500"
                        : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5">Roll</th>
                <th className="p-3.5">Student ID</th>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec, idx) => (
                <tr key={rec.studentId}>
                  <td className="p-3.5 font-bold">#{rec.rollNo}</td>
                  <td className="p-3.5 font-mono text-teal-800">{rec.studentCode}</td>
                  <td className="p-3.5 font-bold text-slate-900">{rec.studentName}</td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(["PRESENT", "ABSENT", "LATE", "LEAVE"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setRecords((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, status: st } : item))
                            )
                          }
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border ${
                            rec.status === st
                              ? st === "PRESENT"
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : st === "ABSENT"
                                ? "bg-rose-600 text-white border-rose-600"
                                : "bg-amber-500 text-white border-amber-500"
                              : "bg-white text-slate-600 border-slate-200"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <input
                      placeholder="Optional note..."
                      value={rec.remarks || ""}
                      onChange={(e) =>
                        setRecords((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, remarks: e.target.value } : item
                          )
                        )
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs w-full"
                    />
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No students found in this class/section.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Recent History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Recent Attendance Logs</h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((h) => {
              const present = h.records.filter(
                (r) => r.status === "PRESENT" || r.status === "LATE"
              ).length;
              return (
                <div key={h._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>
                      {h.className} ({h.section})
                    </span>
                    <span className="text-teal-700">{h.date}</span>
                  </div>
                  <p className="mt-1 text-slate-600">
                    Present: <strong>{present}</strong> / {h.records.length} • By {h.takenByName}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
