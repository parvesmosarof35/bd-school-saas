"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Plus, ExternalLink, ArrowRight, X } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { BD_BOARDS, formatBDT } from "@/lib/bd-grading";

interface TenantSchool {
  _id: string;
  name: string;
  nameBn: string;
  slug: string;
  eiin: string;
  board: string;
  plan: string;
  status: string;
  monthlyPlanFeeBDT: number;
  studentCount: number;
  teacherCount: number;
  totalCollectedBDT: number;
}

export default function SuperAdminPage() {
  const router = useRouter();
  const { apiFetch, setActiveSchoolId } = useApp();
  const [schools, setSchools] = useState<TenantSchool[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: "",
    nameBn: "",
    eiin: "",
    board: "Dhaka",
    address: "",
    phone: "",
    email: "",
    principalName: "",
    plan: "STANDARD",
    adminEmail: "",
    adminPassword: "",
  });

  const load = useCallback(async () => {
    const res = await apiFetch("/api/schools");
    const d = await res.json();
    setSchools(d.schools || []);
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const createSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/schools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowNew(false);
      load();
    }
  };

  const toggleStatus = async (s: TenantSchool) => {
    await apiFetch("/api/schools", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        _id: s._id,
        status: s.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
      }),
    });
    load();
  };

  const mrr = schools
    .filter((s) => s.status === "ACTIVE")
    .reduce((sum, s) => sum + (s.monthlyPlanFeeBDT || 0), 0);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              SaaS Multi-Tenant Schools Control
            </h1>
            <p className="text-xs text-slate-500">
              Total Schools: <strong>{schools.length}</strong> • Monthly SaaS MRR:{" "}
              <strong className="text-teal-700">{formatBDT(mrr)}</strong>
            </p>
          </div>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Onboard School
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {schools.map((s) => (
            <div
              key={s._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{s.name}</h2>
                      <p className="text-xs text-slate-500">
                        {s.nameBn} • EIIN: {s.eiin} • {s.board}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      s.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-3 text-xs">
                  <div>
                    <p className="font-extrabold text-slate-900">{s.studentCount ?? 0}</p>
                    <p className="text-[11px] text-slate-500">Students</p>
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-900">{s.teacherCount ?? 0}</p>
                    <p className="text-[11px] text-slate-500">Teachers</p>
                  </div>
                  <div>
                    <p className="font-extrabold text-teal-700">{s.plan}</p>
                    <p className="text-[11px] text-slate-500">{formatBDT(s.monthlyPlanFeeBDT)}/mo</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    setActiveSchoolId(s._id);
                    router.push("/dashboard");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  Open ERP <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={`/school/${s.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Public Site <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  onClick={() => toggleStatus(s)}
                  className="ml-auto text-xs font-semibold text-slate-600 hover:underline"
                >
                  {s.status === "ACTIVE" ? "Suspend" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {showNew && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b mb-4">
                <h2 className="text-base font-bold">Onboard New Tenant School</h2>
                <button onClick={() => setShowNew(false)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={createSchool} className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="School Name*"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="বাংলা নাম"
                  value={form.nameBn}
                  onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="EIIN*"
                  value={form.eiin}
                  onChange={(e) => setForm({ ...form, eiin: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={form.board}
                  onChange={(e) => setForm({ ...form, board: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {BD_BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b} Board
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Principal Name*"
                  value={form.principalName}
                  onChange={(e) => setForm({ ...form, principalName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Phone*"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="School Email*"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Address*"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  placeholder="Admin Login Email"
                  value={form.adminEmail}
                  onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  placeholder="Admin Password"
                  value={form.adminPassword}
                  onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="sm:col-span-2 rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white">
                  Create School
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
