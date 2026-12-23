"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, IdCard, Printer, Trash2, X, Eye } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";
import { formatBDT } from "@/lib/bd-grading";

interface StudentItem {
  _id: string;
  studentId: string;
  rollNo: number;
  name: string;
  nameBn?: string;
  gender?: string;
  classId: string;
  className: string;
  section: string;
  shift: string;
  version: string;
  bloodGroup?: string;
  fatherName: string;
  motherName: string;
  guardianPhone: string;
  presentAddress: string;
  photoUrl?: string;
  monthlyFee: number;
  waiverPercent: number;
  status: string;
}

interface ClassOption {
  _id: string;
  name: string;
  sections: string[];
  monthlyTuitionFee: number;
}

export default function StudentsPage() {
  const { apiFetch, activeSchoolId, user } = useApp();
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [q, setQ] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [idCardStudent, setIdCardStudent] = useState<StudentItem | null>(null);

  const [form, setForm] = useState({
    name: "",
    nameBn: "",
    classId: "",
    section: "A",
    shift: "Morning",
    version: "Bangla",
    gender: "Male",
    dob: "2012-01-01",
    birthRegNo: "",
    bloodGroup: "O+",
    fatherName: "",
    motherName: "",
    guardianPhone: "",
    presentAddress: "",
    photoUrl: "",
    monthlyFee: "1200",
    waiverPercent: "0",
  });

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (filterClass) params.set("classId", filterClass);

    const [stRes, acRes] = await Promise.all([
      apiFetch(`/api/students?${params.toString()}`),
      apiFetch("/api/academics"),
    ]);
    const stData = await stRes.json();
    const acData = await acRes.json();
    setStudents(stData.students || []);
    setClasses(acData.classes || []);
    if (acData.classes?.[0]?._id) {
      setForm((p) =>
        p.classId
          ? p
          : {
              ...p,
              classId: acData.classes[0]._id,
              section: acData.classes[0].sections?.[0] || "A",
              monthlyFee: String(acData.classes[0].monthlyTuitionFee || 1200),
            }
      );
    }
  }, [apiFetch, q, filterClass]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm((p) => ({
        ...p,
        name: "",
        nameBn: "",
        fatherName: "",
        motherName: "",
        guardianPhone: "",
        presentAddress: "",
        photoUrl: "",
      }));
      load();
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/students?id=${id}`, { method: "DELETE" });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Student Directory & ID Cards</h1>
            <p className="text-xs text-slate-500">
              Manage student admissions, class rolls, waivers, and printable digital ID cards.
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Enroll Student
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 no-print">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              placeholder="Search by name, Student ID, or guardian phone..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden no-print">
          {students.map((st) => (
            <div key={st._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Link href={`/dashboard/students/${st._id}`} className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      st.photoUrl ||
                      (st.gender === "Female"
                        ? "/images/avatars/student-girl-1.svg"
                        : "/images/avatars/student-boy-1.svg")
                    }
                    alt={st.name}
                    className="h-12 w-12 rounded-xl object-cover border border-slate-200 bg-slate-50 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-slate-900 truncate">{st.name}</p>
                    <p className="text-xs font-mono font-bold text-teal-800">
                      {st.studentId} • Roll #{st.rollNo}
                    </p>
                  </div>
                </Link>
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 shrink-0">
                  {formatBDT(st.monthlyFee)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5">
                <span>{st.className} ({st.section})</span>
                <span>{st.guardianPhone}</span>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/dashboard/students/${st._id}`}
                  className="flex-1 rounded-xl bg-teal-700 py-2 text-center text-xs font-bold text-white"
                >
                  Open Profile
                </Link>
                <button
                  onClick={() => setIdCardStudent(st)}
                  className="flex-1 rounded-xl border border-slate-300 py-2 text-xs font-bold text-slate-700"
                >
                  ID Card
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm no-print">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">ID & Roll</th>
                <th className="p-3.5">Class / Shift</th>
                <th className="p-3.5">Guardian</th>
                <th className="p-3.5">Monthly Fee</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((st) => (
                <tr key={st._id} className="hover:bg-slate-50/70">
                  <td className="p-3.5">
                    <Link href={`/dashboard/students/${st._id}`} className="flex items-center gap-2.5 group">
                      <img
                        src={
                          st.photoUrl ||
                          (st.gender === "Female"
                            ? "/images/avatars/student-girl-1.svg"
                            : "/images/avatars/student-boy-1.svg")
                        }
                        alt={st.name}
                        className="h-10 w-10 rounded-xl object-cover border border-slate-200 bg-slate-50"
                      />
                      <div>
                        <p className="font-bold text-slate-900 group-hover:text-teal-700 group-hover:underline">
                          {st.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{st.nameBn || st.bloodGroup}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="p-3.5">
                    <p className="font-mono font-bold text-teal-800">{st.studentId}</p>
                    <p className="text-slate-500">Roll #{st.rollNo}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">
                      {st.className} ({st.section})
                    </p>
                    <p className="text-slate-500">
                      {st.shift} • {st.version}
                    </p>
                  </td>
                  <td className="p-3.5">
                    <p>{st.fatherName}</p>
                    <p className="text-slate-500">{st.guardianPhone}</p>
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold">{formatBDT(st.monthlyFee)}</span>
                    {st.waiverPercent > 0 && (
                      <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                        -{st.waiverPercent}%
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <Link
                      href={`/dashboard/students/${st._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-100"
                    >
                      <Eye className="h-3.5 w-3.5" /> Profile
                    </Link>
                    <button
                      onClick={() => setIdCardStudent(st)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <IdCard className="h-3.5 w-3.5 text-teal-700" /> ID Card
                    </button>
                    <button
                      onClick={() => handleDelete(st._id)}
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

        {/* Enroll Student Modal */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h2 className="text-base font-bold text-slate-900">Enroll New Student</h2>
                <button onClick={() => setShowAdd(false)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Student Name (English)*"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="শিক্ষার্থীর নাম (বাংলায়)"
                  value={form.nameBn}
                  onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={form.classId}
                  onChange={(e) => {
                    const cls = classes.find((c) => c._id === e.target.value);
                    setForm({
                      ...form,
                      classId: e.target.value,
                      section: cls?.sections?.[0] || "A",
                      monthlyFee: String(cls?.monthlyTuitionFee || 1200),
                    });
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Section"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={form.shift}
                  onChange={(e) => setForm({ ...form, shift: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Morning">Morning</option>
                  <option value="Day">Day</option>
                </select>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <input
                  required
                  placeholder="Father's Name*"
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Mother's Name*"
                  value={form.motherName}
                  onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Guardian Mobile (01XXXXXXXXX)*"
                  value={form.guardianPhone}
                  onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Birth Reg No (জন্ম নিবন্ধন)"
                  value={form.birthRegNo}
                  onChange={(e) => setForm({ ...form, birthRegNo: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Monthly Tuition Fee (৳)"
                  value={form.monthlyFee}
                  onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Waiver %"
                  value={form.waiverPercent}
                  onChange={(e) => setForm({ ...form, waiverPercent: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Present Address*"
                  value={form.presentAddress}
                  onChange={(e) => setForm({ ...form, presentAddress: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="sm:col-span-2">
                  <CloudinaryUpload
                    folder="students"
                    label="Upload Student Photo (Cloudinary)"
                    currentUrl={form.photoUrl}
                    onUploaded={(url) => setForm((p) => ({ ...p, photoUrl: url }))}
                  />
                </div>
                <button className="sm:col-span-2 rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
                  Confirm Enrollment
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Printable ID Card Modal */}
        {idCardStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-4 no-print">
                <span className="text-xs font-bold text-slate-500">Student ID Card Preview</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                  <button onClick={() => setIdCardStudent(null)}>
                    <X className="h-5 w-5 text-slate-500" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-teal-800 overflow-hidden text-center">
                <div className="bg-teal-800 text-white py-3 px-4">
                  <p className="text-sm font-extrabold uppercase tracking-wide">
                    {user?.schoolName || "Dhaka Model Academy"}
                  </p>
                  <p className="text-[10px] text-teal-200">STUDENT IDENTITY CARD • SESSION 2026</p>
                </div>
                <div className="p-5 bg-white space-y-3">
                  <div className="mx-auto h-24 w-24 rounded-xl border-2 border-teal-600 overflow-hidden bg-slate-100 flex items-center justify-center">
                    {idCardStudent.photoUrl ? (
                      <img
                        src={idCardStudent.photoUrl}
                        alt={idCardStudent.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-extrabold text-teal-700">
                        {idCardStudent.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{idCardStudent.name}</h3>
                    {idCardStudent.nameBn && (
                      <p className="text-xs font-semibold text-teal-700">{idCardStudent.nameBn}</p>
                    )}
                    <p className="mt-1 inline-block rounded-full bg-teal-50 px-3 py-0.5 font-mono text-xs font-bold text-teal-900 border border-teal-200">
                      ID: {idCardStudent.studentId}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-left text-[11px] bg-slate-50 p-3 rounded-xl">
                    <p>
                      <span className="text-slate-500">Class:</span>{" "}
                      <strong>{idCardStudent.className}</strong>
                    </p>
                    <p>
                      <span className="text-slate-500">Roll:</span>{" "}
                      <strong>#{idCardStudent.rollNo}</strong>
                    </p>
                    <p>
                      <span className="text-slate-500">Section:</span>{" "}
                      <strong>{idCardStudent.section}</strong>
                    </p>
                    <p>
                      <span className="text-slate-500">Blood:</span>{" "}
                      <strong className="text-rose-600">{idCardStudent.bloodGroup || "N/A"}</strong>
                    </p>
                    <p className="col-span-2">
                      <span className="text-slate-500">Guardian:</span>{" "}
                      <strong>{idCardStudent.guardianPhone}</strong>
                    </p>
                  </div>
                  <div className="pt-4 flex justify-between items-end text-[10px] text-slate-500">
                    <span>Valid till Dec 2026</span>
                    <span className="border-t border-slate-400 px-3 pt-0.5 font-semibold text-slate-700">
                      Principal Signature
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
