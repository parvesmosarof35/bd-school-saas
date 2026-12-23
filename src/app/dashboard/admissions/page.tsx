"use client";

import { useEffect, useState, useCallback } from "react";
import { Check, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";

interface AdmissionItem {
  _id: string;
  applicationNo: string;
  studentName: string;
  studentNameBn?: string;
  desiredClassName: string;
  shift: string;
  version: string;
  fatherName: string;
  motherName: string;
  guardianPhone: string;
  previousSchool?: string;
  address: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export default function AdmissionsPage() {
  const { apiFetch, activeSchoolId } = useApp();
  const [admissions, setAdmissions] = useState<AdmissionItem[]>([]);

  const load = useCallback(async () => {
    const res = await apiFetch("/api/admissions");
    const d = await res.json();
    setAdmissions(d.admissions || []);
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const updateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    await apiFetch("/api/admissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Online Admission Applications</h1>
          <p className="text-xs text-slate-500">
            Approving an application automatically enrolls the student and generates a Student ID & Roll No.
          </p>
        </div>

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden">
          {admissions.map((a) => (
            <div key={a._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-mono font-bold text-teal-800">{a.applicationNo}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    a.status === "APPROVED"
                      ? "bg-emerald-100 text-emerald-800"
                      : a.status === "REJECTED"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {a.status}
                </span>
              </div>
              <p className="text-sm font-extrabold text-slate-900">{a.studentName}</p>
              <p className="text-slate-600">
                {a.desiredClassName} • {a.shift} • {a.guardianPhone}
              </p>
              {a.status === "PENDING" && (
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => updateStatus(a._id, "APPROVED")}
                    className="flex-1 rounded-xl bg-emerald-600 py-2 font-bold text-white"
                  >
                    Approve & Enroll
                  </button>
                  <button
                    onClick={() => updateStatus(a._id, "REJECTED")}
                    className="rounded-xl border border-rose-200 px-3 py-2 font-bold text-rose-600"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5">App No</th>
                <th className="p-3.5">Applicant</th>
                <th className="p-3.5">Desired Class</th>
                <th className="p-3.5">Parents & Phone</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admissions.map((a) => (
                <tr key={a._id}>
                  <td className="p-3.5 font-mono font-bold text-teal-800">{a.applicationNo}</td>
                  <td className="p-3.5">
                    <p className="font-bold text-slate-900">{a.studentName}</p>
                    <p className="text-slate-500">{a.studentNameBn || a.previousSchool}</p>
                  </td>
                  <td className="p-3.5">
                    {a.desiredClassName} • {a.shift} ({a.version})
                  </td>
                  <td className="p-3.5">
                    <p>
                      {a.fatherName} / {a.motherName}
                    </p>
                    <p className="text-slate-500">{a.guardianPhone}</p>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        a.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : a.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    {a.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => updateStatus(a._id, "APPROVED")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve & Enroll
                        </button>
                        <button
                          onClick={() => updateStatus(a._id, "REJECTED")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {admissions.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No admission applications yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
