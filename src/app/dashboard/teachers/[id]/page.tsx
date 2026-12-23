"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Clock, Mail, Phone, FileText } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";
import { formatBDT } from "@/lib/bd-grading";

interface TeacherProfileData {
  teacher: {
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
    bloodGroup?: string;
    joiningDate: string;
    monthlySalary: number;
    photoUrl?: string;
    status: string;
  };
  subjects: Array<{ _id: string; className: string; name: string; code: string }>;
  routine: Array<{
    _id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    className: string;
    section: string;
    subjectName: string;
    roomNo: string;
  }>;
  homeworks: Array<{ _id: string; className: string; subjectName: string; title: string; dueDate: string }>;
  materials: Array<{ _id: string; className: string; subjectName: string; title: string; materialType: string }>;
}

export default function TeacherProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { apiFetch } = useApp();
  const [data, setData] = useState<TeacherProfileData | null>(null);

  const load = useCallback(async () => {
    const res = await apiFetch(`/api/teachers/${id}`);
    if (res.ok) setData(await res.json());
  }, [apiFetch, id]);

  useEffect(() => {
    load();
  }, [load]);

  const updatePhoto = async (url: string) => {
    await apiFetch(`/api/teachers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoUrl: url }),
    });
    load();
  };

  if (!data) {
    return (
      <DashboardShell>
        <div className="p-8 text-center text-sm text-slate-500">Loading teacher profile...</div>
      </DashboardShell>
    );
  }

  const { teacher, subjects, routine, homeworks, materials } = data;
  const fallbackAvatar = teacher.name.match(/Farhana|Nusrat|Tasnim|Salma/i)
    ? "/images/avatars/teacher-female.svg"
    : "/images/avatars/teacher-male.svg";

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/teachers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-teal-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Teachers & Staff
          </Link>
          <Link
            href="/dashboard/classroom"
            className="rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            Open Class Collaboration
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-5">
              <img
                src={teacher.photoUrl || fallbackAvatar}
                alt={teacher.name}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl object-cover border-4 border-indigo-100 shadow-md bg-slate-50"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-700 px-3 py-0.5 font-mono text-xs font-bold text-white">
                    {teacher.employeeId}
                  </span>
                  {teacher.mpoIndexNo && (
                    <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                      {teacher.mpoIndexNo}
                    </span>
                  )}
                </div>
                <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{teacher.name}</h1>
                {teacher.nameBn && (
                  <p className="text-sm font-semibold text-teal-700">{teacher.nameBn}</p>
                )}
                <p className="mt-1 text-xs text-slate-600">
                  {teacher.designation} • {teacher.department} • {teacher.qualification}
                </p>
              </div>
            </div>

            <CloudinaryUpload
              folder="teachers"
              label="Change Teacher Photo"
              currentUrl={teacher.photoUrl}
              onUploaded={updatePhoto}
            />
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-5 text-xs">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-slate-500">Contact</p>
              <p className="font-bold text-slate-900 flex items-center gap-1 mt-1">
                <Phone className="h-3.5 w-3.5 text-teal-700" /> {teacher.phone}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-slate-500">Email</p>
              <p className="font-bold text-slate-900 flex items-center gap-1 mt-1 truncate">
                <Mail className="h-3.5 w-3.5 text-teal-700" /> {teacher.email}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-slate-500">Monthly Salary</p>
              <p className="font-extrabold text-teal-800 text-base mt-0.5">
                {formatBDT(teacher.monthlySalary)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-slate-500">Joining Date</p>
              <p className="font-bold text-slate-900 mt-1">{teacher.joiningDate}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 text-xs">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-700" /> Weekly Class Schedule
            </h2>
            {routine.map((r) => (
              <div key={r._id} className="flex justify-between rounded-xl bg-slate-50 p-3">
                <span className="font-bold">
                  {r.dayOfWeek} ({r.startTime})
                </span>
                <span className="text-teal-800 font-semibold">
                  {r.className} ({r.section}) — {r.subjectName}
                </span>
                <span className="text-slate-500">Room {r.roomNo}</span>
              </div>
            ))}
            {routine.length === 0 && (
              <p className="text-slate-500">No routine slots assigned yet.</p>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-600" /> Assigned Subjects & Shared Resources
            </h2>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => (
                <span
                  key={s._id}
                  className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 font-semibold text-teal-900"
                >
                  {s.className}: {s.name} ({s.code})
                </span>
              ))}
            </div>
            <div className="pt-2 space-y-2">
              {homeworks.map((h) => (
                <div key={h._id} className="rounded-xl bg-slate-50 p-2.5 flex justify-between">
                  <span className="font-semibold">
                    HW: {h.title} ({h.className})
                  </span>
                  <span className="text-slate-500">Due {h.dueDate}</span>
                </div>
              ))}
              {materials.map((m) => (
                <div key={m._id} className="rounded-xl bg-slate-50 p-2.5 flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-teal-700" />
                  <span>
                    {m.title} ({m.className})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
