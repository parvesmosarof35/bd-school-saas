"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  Award,
  CreditCard,
  Bell,
  Settings,
  Building2,
  LogOut,
  Globe,
  ExternalLink,
  Menu,
  X,
  GraduationCap,
  MessageSquare,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface SchoolOption {
  _id: string;
  name: string;
  slug: string;
  eiin: string;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, lang, setLang, t, logout, activeSchoolId, setActiveSchoolId, apiFetch } =
    useApp();
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      apiFetch("/api/schools")
        .then((r) => r.json())
        .then((d) => {
          setSchools(d.schools || []);
          if (!activeSchoolId && d.schools?.[0]?._id) {
            setActiveSchoolId(d.schools[0]._id);
          }
        })
        .catch(() => {});
    }
  }, [user, activeSchoolId, setActiveSchoolId, apiFetch]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading workspace...
      </div>
    );
  }

  const activeSchool = schools.find((s) => s._id === activeSchoolId);
  const currentSlug = activeSchool?.slug || user.schoolSlug || "dhaka-model-academy";
  const isStudentOrParent = user.role === "STUDENT" || user.role === "PARENT";

  const navItems = [
    ...(user.role === "SUPER_ADMIN"
      ? [{ href: "/super-admin", label: t.superAdmin, icon: Building2 }]
      : []),
    ...(isStudentOrParent
      ? [
          { href: "/portal", label: t.studentPortal, icon: GraduationCap },
          { href: "/dashboard/classroom", label: t.classroom, icon: MessageSquare },
        ]
      : [
          { href: "/dashboard", label: t.dashboard, icon: LayoutDashboard },
          { href: "/dashboard/classroom", label: t.classroom, icon: MessageSquare },
          { href: "/dashboard/academics", label: t.academics, icon: BookOpen },
          { href: "/dashboard/students", label: t.students, icon: Users },
          { href: "/dashboard/admissions", label: t.admissions, icon: UserCheck },
          { href: "/dashboard/teachers", label: t.teachers, icon: GraduationCap },
          { href: "/dashboard/attendance", label: t.attendance, icon: ClipboardCheck },
          { href: "/dashboard/exams", label: t.exams, icon: Award },
          { href: "/dashboard/fees", label: t.fees, icon: CreditCard },
          { href: "/dashboard/notices", label: t.notices, icon: Bell },
          { href: "/dashboard/settings", label: t.settings, icon: Settings },
        ]),
  ];

  const mobileBottomItems = isStudentOrParent
    ? [
        { href: "/portal", label: "Portal", icon: GraduationCap },
        { href: "/dashboard/classroom", label: "Class", icon: MessageSquare },
        { href: `/school/${currentSlug}`, label: "School", icon: ExternalLink },
      ]
    : [
        { href: "/dashboard", label: "Home", icon: LayoutDashboard },
        { href: "/dashboard/classroom", label: "Class", icon: MessageSquare },
        { href: "/dashboard/students", label: "Students", icon: Users },
        { href: "/dashboard/attendance", label: "Attend", icon: ClipboardCheck },
        { href: "/dashboard/fees", label: "Fees", icon: CreditCard },
      ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between gap-2.5 px-5 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/images/emblem-dma.svg"
            alt="Crest"
            className="h-9 w-9 rounded-xl bg-white p-0.5 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{t.brand}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {activeSchool?.name || user.schoolName || "SaaS Platform"}
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation drawer"
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {user.role === "SUPER_ADMIN" && schools.length > 0 && (
        <div className="px-4 py-3 border-b border-slate-800">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Active Tenant School
          </label>
          <select
            value={activeSchoolId}
            onChange={(e) => setActiveSchoolId(e.target.value)}
            className="w-full rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-2 text-xs text-white"
          >
            {schools.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.eiin})
              </option>
            ))}
          </select>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-teal-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-2">
        <Link
          href={`/school/${currentSlug}`}
          target="_blank"
          className="flex items-center justify-between rounded-xl bg-slate-800 px-3 py-2.5 text-xs font-semibold text-teal-300 hover:bg-slate-700"
        >
          <span>{t.publicSite}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-300 hover:bg-slate-800"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 no-print">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="w-72 max-w-[82vw] h-full shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur px-3.5 py-2.5 sm:px-6 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-slate-200 p-2.5 lg:hidden hover:bg-slate-50 shrink-0"
            >
              <Menu className="h-4 w-4 text-slate-700" />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{user.name}</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                <span className="font-semibold text-teal-700">{user.role}</span> • {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLang(lang === "bn" ? "en" : "bn")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-teal-700" />
              {lang === "bn" ? "EN" : "বাংলা"}
            </button>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Thumb-Zone Bottom Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden no-print"
        >
          <div className="grid grid-cols-5 h-16">
            {mobileBottomItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold ${
                    active ? "text-teal-700" : "text-slate-500"
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${active ? "text-teal-700" : "text-slate-500"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {mobileBottomItems.length < 5 && (
              <button
                onClick={() => setMobileOpen(true)}
                className="flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-slate-500"
              >
                <Menu className="h-4 w-4" />
                <span>More</span>
              </button>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}
