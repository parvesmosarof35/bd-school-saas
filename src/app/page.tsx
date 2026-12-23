"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Building2,
  CheckCircle2,
  ArrowRight,
  Globe,
  ShieldCheck,
  BookOpen,
  CreditCard,
  Users,
  FileCheck2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface PublicSchool {
  _id: string;
  name: string;
  nameBn: string;
  slug: string;
  eiin: string;
  board: string;
  schoolType: string;
  district: string;
  currentSession: string;
}

export default function HomePage() {
  const router = useRouter();
  const { lang, setLang, refreshUser } = useApp();
  const [schools, setSchools] = useState<PublicSchool[]>([]);
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/schools?public=1")
      .then((r) => r.json())
      .then((d) => setSchools(d.schools || []))
      .catch(() => {});
  }, []);

  const quickLogin = async (demoEmail: string, targetPath: string, key: string) => {
    setLoadingRole(key);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoEmail }),
      });
      if (res.ok) {
        await refreshUser();
        router.push(targetPath);
      }
    } finally {
      setLoadingRole(null);
    }
  };

  const isBn = lang === "bn";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  {isBn ? "শিক্ষা-ওএস বিডি" : "ShikshaOS BD"}
                </span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 border border-teal-200">
                  SaaS
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isBn ? "বাংলাদেশি স্কুল ম্যানেজমেন্ট প্ল্যাটফর্ম" : "Cloud ERP for Bangladeshi Schools"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setLang(isBn ? "en" : "bn")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-teal-700" />
              {isBn ? "English" : "বাংলা"}
            </button>
            <Link
              href="/login"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {isBn ? "লগইন" : "Sign In"}
            </Link>
            <Link
              href="/register-school"
              className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-800"
            >
              {isBn ? "নতুন স্কুল খুলুন" : "Register School"}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-white/20">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {isBn
                  ? "মাল্টি-টেন্যান্ট SaaS • ১টি প্ল্যাটফর্মে শত শত স্কুল"
                  : "Multi-Tenant SaaS • Built for Bangladesh Education Boards"}
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                {isBn
                  ? "বাংলাদেশের স্কুল, কলেজ ও মাদ্রাসার জন্য আধুনিক ডিজিটাল ক্যাম্পাস"
                  : "Complete School Management SaaS Built for Bangladesh"}
              </h1>
              <p className="max-w-2xl text-base text-teal-100 sm:text-lg">
                {isBn
                  ? "ভর্তি, হাজিরা, NCTB গ্রেডিং (CQ+MCQ+Practical) ফলাফল, বিকাশ/নগদ বেতন রসিদ, আইডি কার্ড, প্রবেশপত্র এবং প্রতিটি স্কুলের নিজস্ব ওয়েবসাইট—সবকিছু এক জায়গায়।"
                  : "Manage students, teachers, daily attendance, NCTB CQ+MCQ GPA results, bKash/Nagad tuition receipts, printable ID & admit cards, plus a live public website for every school."}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/register-school"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow hover:bg-amber-300"
                >
                  {isBn ? "আপনার স্কুল সেটআপ করুন" : "Launch Your School Free"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {schools[0] && (
                  <Link
                    href={`/school/${schools[0].slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20"
                  >
                    {isBn ? "ডেমো স্কুল ওয়েবসাইট দেখুন" : "View Live School Portal"}
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>

            {/* Instant 1-Click Role Demo Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {isBn ? "১-ক্লিক লাইভ ডেমো প্রবেশ" : "Instant Role-Based Demo"}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Target School: Dhaka Model Academy (EIIN: 108245)
                    </p>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-teal-700" />
                </div>

                <div className="mt-4 grid gap-2.5">
                  {[
                    {
                      key: "admin",
                      email: "principal@dhakamodel.edu.bd",
                      title: isBn ? "প্রিন্সিপাল / স্কুল অ্যাডমিন" : "Principal / School Admin",
                      sub: "Full ERP, Students, Teachers, Fees, Exams, Settings",
                      path: "/dashboard",
                      badge: "Primary Target",
                    },
                    {
                      key: "super",
                      email: "superadmin@shikshaos.bd",
                      title: isBn ? "সুপার অ্যাডমিন (SaaS মালিক)" : "SaaS Super Admin",
                      sub: "Manage all schools, plans, EIIN & tenant switching",
                      path: "/super-admin",
                      badge: "Multi-Tenant",
                    },
                    {
                      key: "teacher",
                      email: "teacher@dhakamodel.edu.bd",
                      title: isBn ? "শিক্ষক প্যানেল" : "Teacher Portal",
                      sub: "Take Attendance, Enter CQ/MCQ Marks, View Routine",
                      path: "/dashboard/attendance",
                      badge: "Academic",
                    },
                    {
                      key: "accounts",
                      email: "accounts@dhakamodel.edu.bd",
                      title: isBn ? "হিসাবরক্ষক (ফি ও রসিদ)" : "Accountant Portal",
                      sub: "Monthly Tuition Invoices, bKash/Nagad Receipts, Ledger",
                      path: "/dashboard/fees",
                      badge: "Finance",
                    },
                    {
                      key: "student",
                      email: "student@dhakamodel.edu.bd",
                      title: isBn ? "শিক্ষার্থী / অভিভাবক" : "Student / Parent Portal",
                      sub: "View GPA Marksheet, Fee Receipts, Routine & Attendance",
                      path: "/portal",
                      badge: "Guardian",
                    },
                  ].map((item) => (
                    <button
                      key={item.key}
                      onClick={() => quickLogin(item.email, item.path, item.key)}
                      disabled={loadingRole !== null}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-teal-600 hover:bg-teal-50/60"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{item.title}</span>
                          <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{item.sub}</p>
                      </div>
                      <span className="text-xs font-bold text-teal-700">
                        {loadingRole === item.key ? "..." : "Enter →"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Tenant Schools */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isBn ? "প্ল্যাটফর্মে যুক্ত সক্রিয় প্রতিষ্ঠানসমূহ" : "Active Schools on Platform"}
            </h2>
            <p className="text-sm text-slate-600">
              {isBn
                ? "প্রতিটি স্কুলের রয়েছে আলাদা ডাটাবেজ আইসোলেশন ও পাবলিক ওয়েবসাইট"
                : "Each tenant school has isolated records, online admission form, and public result portal."}
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {schools.map((s) => (
            <div
              key={s._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                    EIIN: {s.eiin}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{s.name}</h3>
                <p className="text-sm font-medium text-teal-700">{s.nameBn}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {s.schoolType} • {s.board} Board • {s.district}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2 pt-4 border-t border-slate-100">
                <Link
                  href={`/school/${s.slug}`}
                  className="flex-1 rounded-lg bg-teal-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-teal-800"
                >
                  {isBn ? "পাবলিক পোর্টাল ও রেজাল্ট" : "Public Website & Results"}
                </Link>
                <Link
                  href={`/school/${s.slug}#admission`}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {isBn ? "ভর্তি" : "Apply"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 text-center">
            {isBn ? "বাংলাদেশি স্কুলের জন্য প্রয়োজনীয় সকল মডিউল" : "Everything a Bangladeshi School Needs"}
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Users,
                title: "Student ERP & Digital ID Cards",
                desc: "Bangla & English names, Birth Reg No, Class/Section/Shift, Guardian NID, Waiver %, and printable ID cards.",
              },
              {
                icon: FileCheck2,
                title: "NCTB GPA Result & Marksheet",
                desc: "Automatic CQ + MCQ + Practical calculation, 4th subject bonus rule, merit rank, and printable Academic Transcript.",
              },
              {
                icon: CreditCard,
                title: "bKash / Nagad Fee & Accounts",
                desc: "Bulk monthly invoice generation, tuition waiver deductions, Cash/bKash/Nagad collection & printable Money Receipts.",
              },
              {
                icon: BookOpen,
                title: "Class Routine & Attendance",
                desc: "Sunday–Thursday BD school week routine, daily class-wise attendance with Absentee alert logs.",
              },
              {
                icon: Globe,
                title: "Auto Public School Website",
                desc: "Every school gets a public notice board, teacher directory, online admission portal & live result search.",
              },
              {
                icon: ShieldCheck,
                title: "SaaS Multi-School Control",
                desc: "Manage unlimited schools from one Super Admin panel with subscription tiers, student limits & SMS credits.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/50">
                <f.icon className="h-7 w-7 text-teal-700" />
                <h3 className="mt-3 text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SaaS Pricing in BDT */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900">
            {isBn ? "সহজ ও সাশ্রয়ী SaaS প্যাকেজ" : "Simple SaaS Pricing for Schools"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Transparent monthly billing in Bangladeshi Taka (৳)
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              plan: "Starter",
              price: "৳1,500",
              limit: "Up to 500 Students",
              features: ["Student & Teacher ERP", "Daily Attendance", "Fee Receipts", "Public Notice Board"],
            },
            {
              plan: "Standard",
              price: "৳3,500",
              limit: "Up to 1,500 Students",
              popular: true,
              features: [
                "Everything in Starter",
                "NCTB GPA Marksheet & Merit List",
                "Online Admission Portal",
                "ID Card & Admit Card Print",
              ],
            },
            {
              plan: "Enterprise",
              price: "৳5,500",
              limit: "Up to 5,000 Students",
              features: [
                "Multi-Shift & College Group Support",
                "Income & Expense Ledger",
                "Priority Cloudinary Media CDN",
                "Custom Domain Ready",
              ],
            },
          ].map((p) => (
            <div
              key={p.plan}
              className={`rounded-2xl p-6 border ${
                p.popular
                  ? "border-teal-700 bg-white shadow-lg ring-2 ring-teal-700/15"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">{p.plan}</h3>
                {p.popular && (
                  <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Most Popular
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900">{p.price}</span>
                <span className="text-xs text-slate-500">/month</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-teal-700">{p.limit}</p>
              <ul className="mt-5 space-y-2.5">
                {p.features.map((ft) => (
                  <li key={ft} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                    <span>{ft}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/register-school?plan=${p.plan.toUpperCase()}`}
                className="mt-6 block w-full rounded-xl bg-teal-700 py-2.5 text-center text-xs font-bold text-white hover:bg-teal-800"
              >
                Start with {p.plan}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
