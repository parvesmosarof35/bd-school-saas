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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {data?.school?.name || "School Dashboard"}
            </h1>
            <p className="text-xs text-slate-500">
              {data?.school?.nameBn} • EIIN: {data?.school?.eiin} • {data?.school?.board} Board •
              Session {data?.school?.currentSession}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/students"
              className="rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              + Add Student
            </Link>
            <Link
              href="/dashboard/attendance"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Take Attendance
            </Link>
            <Link
              href="/dashboard/fees"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Collect Fee
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.totalStudents}</span>
              <Users className="h-5 w-5 text-teal-700" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats?.totalStudents ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Boys: {stats?.maleStudents ?? 0} • Girls: {stats?.femaleStudents ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.totalTeachers}</span>
              <GraduationCap className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats?.totalTeachers ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {stats?.classesCount ?? 0} active classes
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.todayAttendance}</span>
              <ClipboardCheck className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {stats?.todayAttendanceRate ?? 0}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats?.todayPresent ?? 0} / {stats?.todayMarked ?? 0} marked today
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{t.monthlyCollection}</span>
              <CreditCard className="h-5 w-5 text-amber-600" />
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
            <h2 className="text-base font-bold text-slate-900 mb-4">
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
                        className="h-full rounded-full bg-teal-600"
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
                className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-900"
              >
                <span className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4" />
                  Pending Admissions: {stats?.pendingAdmissions ?? 0}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/exams"
                className="flex items-center justify-between rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs font-bold text-teal-900"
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
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Bell className="h-4 w-4 text-amber-500" />
                Recent Notices
              </h2>
              <Link href="/dashboard/notices" className="text-xs font-semibold text-teal-700 hover:underline">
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
