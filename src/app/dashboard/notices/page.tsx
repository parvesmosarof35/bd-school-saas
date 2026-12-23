"use client";

import { useEffect, useState, useCallback } from "react";
import { Bell, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";

interface NoticeItem {
  _id: string;
  title: string;
  titleBn?: string;
  category: string;
  body: string;
  attachmentUrl?: string;
  isPublic: boolean;
  publishDate: string;
}

export default function NoticesPage() {
  const { apiFetch, activeSchoolId } = useApp();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [form, setForm] = useState({
    title: "",
    titleBn: "",
    category: "GENERAL",
    body: "",
    attachmentUrl: "",
    isPublic: true,
    isPinned: false,
  });

  const load = useCallback(async () => {
    const res = await apiFetch("/api/notices");
    const d = await res.json();
    setNotices(d.notices || []);
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        title: "",
        titleBn: "",
        category: "GENERAL",
        body: "",
        attachmentUrl: "",
        isPublic: true,
        isPinned: false,
      });
      load();
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/notices?id=${id}`, { method: "DELETE" });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Notice Board Management</h1>
          <p className="text-xs text-slate-500">
            Publish official circulars to Teacher/Student portals and your Public School Website.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreate}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
          >
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Bell className="h-4 w-4 text-teal-700" /> Publish Notice
            </h2>
            <input
              required
              placeholder="Notice Title (English)*"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="শিরোনাম (বাংলায়)"
              value={form.titleBn}
              onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="GENERAL">General Notice</option>
              <option value="EXAM">Exam Circular</option>
              <option value="ADMISSION">Admission Notice</option>
              <option value="HOLIDAY">Holiday / Vacation</option>
              <option value="URGENT">Urgent Alert</option>
            </select>
            <textarea
              required
              rows={4}
              placeholder="Notice details..."
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <CloudinaryUpload
              folder="notices"
              label="Attach Circular Image (Optional)"
              currentUrl={form.attachmentUrl}
              onUploaded={(url) => setForm((p) => ({ ...p, attachmentUrl: url }))}
            />
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              />
              Show on Public School Website
            </label>
            <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white hover:bg-teal-800">
              Publish Notice
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {notices.map((n) => (
              <div key={n._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                    {n.category} • {n.publishDate}
                  </span>
                  <button onClick={() => handleDelete(n._id)} className="text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{n.title}</h3>
                {n.titleBn && <p className="text-xs text-teal-700">{n.titleBn}</p>}
                <p className="mt-1.5 text-xs text-slate-600">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
