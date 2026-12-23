"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  GraduationCap,
  ClipboardCheck,
  CreditCard,
  AlertCircle,
  UserCheck,
  Bell,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { formatBDT } from "@/lib/bd-grading";

interface DashboardData {
  school: {
    name: string;
    nameBn: string;
    eiin: string;
    board: string;
    slug: string;
    currentSession: string;
    plan: string;
    logoUrl?: string;
    bannerUrl?: string;
  };
  stats: {
    totalStudents: number;
    maleStudents: number;
    femaleStudents: number;
    totalTeachers: number;
    pendingAdmissions: number;
    classesCount: number;
    todayAttendanceRate: number;
    todayMarked: number;
    todayPresent: number;
    totalCollected: number;
    totalDue: number;
    ledgerIncome: number;
    ledgerExpense: number;
  };
  recentNotices: Array<{
    _id: string;
    title: string;
    category: string;
    publishDate: string;
  }>;
  classDistribution: Array<{ _id: string; count: number }>;
}

export default function DashboardPage() {
  const { apiFetch, activeSchoolId, t } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    apiFetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {});
  }, [apiFetch, activeSchoolId]);

  const stats = data?.stats;

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Visual School Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-800 p-6 text-white shadow-md">
          <img
            src={data?.school?.bannerUrl || "/images/hero-campus.jpg"}
            alt="Campus Banner"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={data?.school?.logoUrl || "/images/emblem-dma.svg"}
                alt="School Crest"
                className="h-14 w-14 rounded-2xl border-2 border-white/80 bg-white p-1 shadow"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold">
                    {data?.school?.name || "School Dashboard"}
                  </h1>
                  <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                    {data?.school?.plan || "STANDARD"}
                  </span>
                </div>
                <p className="text-xs text-teal-100 mt-0.5">
                  {data?.school?.nameBn} • EIIN: {data?.school?.eiin} • {data?.school?.board} Board
                  • Session {data?.school?.currentSession}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/students"
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 shadow"
              >
                + Enroll Student
              </Link>
              <Link
                href="/dashboard/attendance"
                className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/25"
              >
                Take Attendance
              </Link>
              <Link
                href="/dashboard/fees"
                className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/25"
              >
                Collect Fee
              </Link>
              {data?.school?.slug && (
                <Link
                  href={`/school/${data.school.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-teal-900 hover:bg-slate-100"
                >
                  Public Site <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.totalStudents}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats?.totalStudents ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Boys: {stats?.maleStudents ?? 0} • Girls: {stats?.femaleStudents ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.totalTeachers}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <GraduationCap className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats?.totalTeachers ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {stats?.classesCount ?? 0} active classes
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.todayAttendance}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ClipboardCheck className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats?.todayAttendanceRate ?? 0}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats?.todayPresent ?? 0} / {stats?.todayMarked ?? 0} marked today
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.monthlyCollection}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <CreditCard className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {formatBDT(stats?.totalCollected ?? 0)}
            </p>
            <p className="mt-1 text-xs text-rose-600 font-semibold">
              Due: {formatBDT(stats?.totalDue ?? 0)}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Class Distribution */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900 mb-4">
              Student Strength by Class
            </h2>
            <div className="space-y-3">
              {(data?.classDistribution || []).map((c) => {
                const max = Math.max(
                  1,
                  ...(data?.classDistribution || []).map((x) => x.count)
                );
                const pct = Math.round((c.count / max) * 100);
                return (
                  <div key={c._id}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>{c._id}</span>
                      <span className="text-teal-700">{c.count} students</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {(!data?.classDistribution || data.classDistribution.length === 0) && (
                <p className="text-xs text-slate-500">No students enrolled yet.</p>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <Link
                href="/dashboard/admissions"
                className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-900 hover:bg-amber-100 transition"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4" />
                  Pending Admissions: {stats?.pendingAdmissions ?? 0}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/exams"
                className="flex items-center justify-between rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs font-bold text-teal-900 hover:bg-teal-100 transition"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Manage GPA Results
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Recent Notices */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Bell className="h-4 w-4 text-amber-500" />
                Recent Notices
              </h2>
              <Link
                href="/dashboard/notices"
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {(data?.recentNotices || []).map((n) => (
                <div key={n._id} className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-teal-700">{n.category}</span>
                    <span className="text-slate-400">{n.publishDate}</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-900">{n.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
