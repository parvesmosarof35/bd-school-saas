"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Trash2, X, Eye } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";
import { formatBDT } from "@/lib/bd-grading";

interface TeacherItem {
  _id: string;
  employeeId: string;
  name: string;
  nameBn?: string;
  designation: string;
  department: string;
  qualification: string;
  mpoIndexNo?: string;
  subjectSpecialty?: string;
  phone: string;
  email: string;
  monthlySalary: number;
  photoUrl?: string;
}

export default function TeachersPage() {
  const { apiFetch, activeSchoolId } = useApp();
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    nameBn: "",
    designation: "Assistant Teacher",
    department: "Academic",
    qualification: "M.Sc, B.Ed",
    mpoIndexNo: "",
    subjectSpecialty: "",
    phone: "",
    email: "",
    monthlySalary: "28000",
    photoUrl: "",
  });

  const load = useCallback(async () => {
    const res = await apiFetch("/api/teachers");
    const d = await res.json();
    setTeachers(d.teachers || []);
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({
        name: "",
        nameBn: "",
        designation: "Assistant Teacher",
        department: "Academic",
        qualification: "M.Sc, B.Ed",
        mpoIndexNo: "",
        subjectSpecialty: "",
        phone: "",
        email: "",
        monthlySalary: "28000",
        photoUrl: "",
      });
      load();
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/teachers?id=${id}`, { method: "DELETE" });
    load();
  };

  const totalPayroll = teachers.reduce((sum, t) => sum + (t.monthlySalary || 0), 0);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Teachers, Staff & Payroll</h1>
            <p className="text-xs text-slate-500">
              Active Staff: {teachers.length} • Monthly Payroll Estimate:{" "}
              <strong className="text-teal-700">{formatBDT(totalPayroll)}</strong>
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Add Teacher / Staff
          </button>
        </div>

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden">
          {teachers.map((t) => (
            <div key={t._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <Link href={`/dashboard/teachers/${t._id}`} className="flex items-center gap-3">
                <img
                  src={
                    t.photoUrl ||
                    (t.name.match(/Farhana|Nusrat|Tasnim|Salma/i)
                      ? "/images/avatars/teacher-female.svg"
                      : "/images/avatars/teacher-male.svg")
                  }
                  alt={t.name}
                  className="h-12 w-12 rounded-xl object-cover border border-slate-200 bg-slate-50 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-extrabold text-sm text-slate-900 truncate">{t.name}</p>
                  <p className="text-xs text-teal-700 font-semibold">{t.designation}</p>
                  <p className="text-[11px] font-mono text-slate-500">{t.employeeId}</p>
                </div>
              </Link>
              <div className="flex justify-between text-xs bg-slate-50 rounded-xl p-2.5">
                <span>{t.phone}</span>
                <strong className="text-teal-800">{formatBDT(t.monthlySalary)}</strong>
              </div>
              <Link
                href={`/dashboard/teachers/${t._id}`}
                className="block w-full rounded-xl bg-indigo-700 py-2 text-center text-xs font-bold text-white"
              >
                View 360° Profile
              </Link>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5">ID & Name</th>
                <th className="p-3.5">Designation</th>
                <th className="p-3.5">Qualification & MPO</th>
                <th className="p-3.5">Contact</th>
                <th className="p-3.5">Salary (BDT)</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <tr key={t._id}>
                  <td className="p-3.5">
                    <Link href={`/dashboard/teachers/${t._id}`} className="flex items-center gap-2.5 group">
                      <img
                        src={
                          t.photoUrl ||
                          (t.name.match(/Farhana|Nusrat|Tasnim|Salma/i)
                            ? "/images/avatars/teacher-female.svg"
                            : "/images/avatars/teacher-male.svg")
                        }
                        alt={t.name}
                        className="h-10 w-10 rounded-xl object-cover border border-slate-200 bg-slate-50"
                      />
                      <div>
                        <p className="font-bold text-slate-900 group-hover:text-teal-700 group-hover:underline">
                          {t.name}
                        </p>
                        <p className="font-mono text-[11px] text-teal-700">{t.employeeId}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">{t.designation}</p>
                    <p className="text-slate-500">{t.subjectSpecialty || t.department}</p>
                  </td>
                  <td className="p-3.5">
                    <p>{t.qualification}</p>
                    {t.mpoIndexNo && <p className="text-slate-500">{t.mpoIndexNo}</p>}
                  </td>
                  <td className="p-3.5">
                    <p>{t.phone}</p>
                    <p className="text-slate-500">{t.email}</p>
                  </td>
                  <td className="p-3.5 font-bold text-slate-900">{formatBDT(t.monthlySalary)}</td>
                  <td className="p-3.5 text-right space-x-2">
                    <Link
                      href={`/dashboard/teachers/${t._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                    >
                      <Eye className="h-3.5 w-3.5" /> Profile
                    </Link>
                    <button onClick={() => handleDelete(t._id)} className="text-rose-600">
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h2 className="text-base font-bold">Add Teacher or Staff</h2>
                <button onClick={() => setShowAdd(false)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Full Name*"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="নাম (বাংলায়)"
                  value={form.nameBn}
                  onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Designation (e.g. Senior Teacher)"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Subject Specialty"
                  value={form.subjectSpecialty}
                  onChange={(e) => setForm({ ...form, subjectSpecialty: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Qualification (M.Sc, B.Ed)"
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="MPO Index No (Optional)"
                  value={form.mpoIndexNo}
                  onChange={(e) => setForm({ ...form, mpoIndexNo: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Mobile*"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Email*"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Monthly Salary (BDT)"
                  value={form.monthlySalary}
                  onChange={(e) => setForm({ ...form, monthlySalary: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="sm:col-span-2">
                  <CloudinaryUpload
                    folder="teachers"
                    label="Upload Photo (Cloudinary)"
                    currentUrl={form.photoUrl}
                    onUploaded={(url) => setForm((p) => ({ ...p, photoUrl: url }))}
                  />
                </div>
                <button className="sm:col-span-2 rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
                  Save Teacher
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
