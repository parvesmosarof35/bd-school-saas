"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";
import { BD_BOARDS, BD_SCHOOL_TYPES } from "@/lib/bd-grading";

export default function SettingsPage() {
  const { apiFetch, activeSchoolId } = useApp();
  const [form, setForm] = useState({
    name: "",
    nameBn: "",
    eiin: "",
    board: "Dhaka",
    schoolType: "School & College",
    address: "",
    phone: "",
    email: "",
    principalName: "",
    principalMessage: "",
    currentSession: "2026",
    logoUrl: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        if (d.school) {
          setForm({
            name: d.school.name || "",
            nameBn: d.school.nameBn || "",
            eiin: d.school.eiin || "",
            board: d.school.board || "Dhaka",
            schoolType: d.school.schoolType || "School & College",
            address: d.school.address || "",
            phone: d.school.phone || "",
            email: d.school.email || "",
            principalName: d.school.principalName || "",
            principalMessage: d.school.principalMessage || "",
            currentSession: d.school.currentSession || "2026",
            logoUrl: d.school.logoUrl || "",
          });
        }
      });
  }, [apiFetch, activeSchoolId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await apiFetch("/api/schools", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) setSaved(true);
  };

  return (
    <DashboardShell>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">School Profile & Settings</h1>
            <p className="text-xs text-slate-500">
              Changes reflect across ID cards, transcripts, receipts, and your public website.
            </p>
          </div>
          {saved && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Settings Updated
            </span>
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">School Name (EN)</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">স্কুলের নাম (বাংলা)</label>
            <input
              value={form.nameBn}
              onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">EIIN</label>
            <input
              required
              value={form.eiin}
              onChange={(e) => setForm({ ...form, eiin: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Education Board</label>
            <select
              value={form.board}
              onChange={(e) => setForm({ ...form, board: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              {BD_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">School Type</label>
            <select
              value={form.schoolType}
              onChange={(e) => setForm({ ...form, schoolType: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              {BD_SCHOOL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Session</label>
            <input
              value={form.currentSession}
              onChange={(e) => setForm({ ...form, currentSession: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Principal Name</label>
            <input
              value={form.principalName}
              onChange={(e) => setForm({ ...form, principalName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Principal&apos;s Message</label>
            <textarea
              rows={3}
              value={form.principalMessage}
              onChange={(e) => setForm({ ...form, principalMessage: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <CloudinaryUpload
              folder="logos"
              label="Upload School Logo (Cloudinary)"
              currentUrl={form.logoUrl}
              onUploaded={(url) => setForm((p) => ({ ...p, logoUrl: url }))}
            />
          </div>
          <div className="sm:col-span-2">
            <button className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
              <Save className="h-4 w-4" /> Save School Settings
            </button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}
