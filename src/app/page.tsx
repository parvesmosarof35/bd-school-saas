"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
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
  Award,
  IdCard,
  Receipt,
  ClipboardCheck,
  MapPin,
  PhoneCall,
  Layers,
  Menu,
  X,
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
  address?: string;
  principalName?: string;
  establishedYear?: number;
  logoUrl?: string;
  bannerUrl?: string;
  currentSession: string;
}

export default function HomePage() {
  const router = useRouter();
  const { lang, setLang, refreshUser } = useApp();
  const [schools, setSchools] = useState<PublicSchool[]>([]);
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"transcript" | "receipt" | "idcard" | "attendance">(
    "transcript"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      {/* Floating Glassmorphic Navbar */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "ShikshaOS BD",
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            offers: {
              "@type": "Offer",
              priceCurrency: "BDT",
              price: "1500",
            },
          }),
        }}
      />
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-900 text-white shadow-md shadow-teal-900/15">
              <GraduationCap className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                  {isBn ? "শিক্ষা-ওএস বিডি" : "ShikshaOS BD"}
                </span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-800 border border-teal-200">
                  SaaS
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                {isBn ? "বাংলাদেশি স্কুল ম্যানেজমেন্ট প্ল্যাটফর্ম" : "Smart Cloud ERP for Bangladesh"}
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#campus" className="hover:text-teal-700 transition">
              {isBn ? "ক্যাম্পাস" : "Campus Life"}
            </a>
            <a href="#preview" className="hover:text-teal-700 transition">
              {isBn ? "সিস্টেম প্রিভিউ" : "ERP Preview"}
            </a>
            <a href="#schools" className="hover:text-teal-700 transition">
              {isBn ? "সক্রিয় স্কুল" : "Live Schools"}
            </a>
            <a href="#pricing" className="hover:text-teal-700 transition">
              {isBn ? "প্যাকেজ" : "Pricing"}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(isBn ? "en" : "bn")}
              aria-label="Toggle language"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <Globe className="h-3.5 w-3.5 text-teal-700" />
              <span>{isBn ? "EN" : "বাংলা"}</span>
            </button>
            <Link
              href="/login"
              className="hidden sm:inline-block rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              {isBn ? "লগইন" : "Sign In"}
            </Link>
            <Link
              href="/register-school"
              className="hidden sm:inline-block rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-teal-900/20 hover:bg-teal-800 transition"
            >
              {isBn ? "স্কুল নিবন্ধন" : "Launch School"}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              className="md:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-700"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
              <a
                href="#campus"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-slate-50 px-3 py-2.5"
              >
                {isBn ? "ক্যাম্পাস" : "Campus Life"}
              </a>
              <a
                href="#preview"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-slate-50 px-3 py-2.5"
              >
                {isBn ? "সিস্টেম প্রিভিউ" : "ERP Preview"}
              </a>
              <a
                href="#schools"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-slate-50 px-3 py-2.5"
              >
                {isBn ? "সক্রিয় স্কুল" : "Live Schools"}
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-slate-50 px-3 py-2.5"
              >
                {isBn ? "প্যাকেজ" : "Pricing"}
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/login"
                className="rounded-xl border border-slate-300 py-2.5 text-center text-xs font-bold text-slate-800"
              >
                {isBn ? "লগইন" : "Sign In"}
              </Link>
              <Link
                href="/register-school"
                className="rounded-xl bg-teal-700 py-2.5 text-center text-xs font-bold text-white"
              >
                {isBn ? "স্কুল নিবন্ধন" : "Launch School"}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Editorial Hero Section with Campus Photography & Floating UI Cards */}
      <main>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#042f2e] via-[#0f524c] to-[#064e3b] text-white">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Copy & Instant Role Launcher */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-white/20 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {isBn
                  ? "মাল্টি-টেন্যান্ট SaaS • সকল শিক্ষা বোর্ডের জন্য উপযোগী"
                  : "Multi-Tenant SaaS • Built for Bangladeshi Schools & Colleges"}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-[1.15]">
                {isBn
                  ? "বাংলাদেশের স্কুল ও কলেজের জন্য প্রিমিয়াম ডিজিটাল ক্যাম্পাস"
                  : "Transform Your School Into a Modern Digital Campus"}
              </h1>

              <p className="text-base text-teal-100/95 sm:text-lg leading-relaxed">
                {isBn
                  ? "ভর্তি, দৈনিক হাজিরা, NCTB গ্রেডিং (CQ+MCQ+Practical) ফলাফল, বিকাশ/নগদ বেতন রসিদ, আইডি কার্ড এবং প্রতিটি স্কুলের নিজস্ব পাবলিক ওয়েবসাইট—সব এক প্ল্যাটফর্মে।"
                  : "Unify admissions, daily attendance, NCTB CQ+MCQ GPA results, bKash/Nagad tuition receipts, digital ID cards, and a live public school website in one fast SaaS platform."}
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register-school"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 hover:bg-amber-300 transition"
                >
                  {isBn ? "আপনার স্কুল সেটআপ করুন" : "Register Your School"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/school/dhaka-model-academy"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/20 transition"
                >
                  {isBn ? "ঢাকা মডেল একাডেমি পোর্টাল" : "Explore Demo School Site"}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>

              {/* 1-Click Role Launcher Pills */}
              <div className="rounded-2xl bg-slate-950/35 p-4 ring-1 ring-white/15 backdrop-blur-md">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {isBn ? "১-ক্লিক লাইভ ডেমো প্যানেল" : "1-Click Live Demo Access"}
                  </span>
                  <span className="text-[11px] text-teal-200">
                    Dhaka Model Academy (EIIN: 108245)
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    {
                      key: "admin",
                      email: "principal@dhakamodel.edu.bd",
                      label: isBn ? "প্রিন্সিপাল অ্যাডমিন" : "Principal Admin",
                      path: "/dashboard",
                    },
                    {
                      key: "super",
                      email: "superadmin@shikshaos.bd",
                      label: isBn ? "সুপার অ্যাডমিন (SaaS)" : "SaaS Super Admin",
                      path: "/super-admin",
                    },
                    {
                      key: "teacher",
                      email: "teacher@dhakamodel.edu.bd",
                      label: isBn ? "শিক্ষক প্যানেল" : "Teacher Portal",
                      path: "/dashboard/attendance",
                    },
                    {
                      key: "accounts",
                      email: "accounts@dhakamodel.edu.bd",
                      label: isBn ? "হিসাব ও ফি" : "Accountant",
                      path: "/dashboard/fees",
                    },
                    {
                      key: "student",
                      email: "student@dhakamodel.edu.bd",
                      label: isBn ? "শিক্ষার্থী পোর্টাল" : "Student / Parent",
                      path: "/portal",
                    },
                    {
                      key: "public",
                      email: "",
                      label: isBn ? "পাবলিক ওয়েবসাইট" : "Public Result Site",
                      path: "/school/dhaka-model-academy",
                    },
                  ].map((item) =>
                    item.email ? (
                      <button
                        key={item.key}
                        onClick={() => quickLogin(item.email, item.path, item.key)}
                        disabled={loadingRole !== null}
                        className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-left text-xs font-semibold text-white hover:bg-amber-400 hover:text-slate-950 transition"
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="ml-1 opacity-75">
                          {loadingRole === item.key ? "..." : "→"}
                        </span>
                      </button>
                    ) : (
                      <Link
                        key={item.key}
                        href={item.path}
                        className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-left text-xs font-semibold text-emerald-200 hover:bg-white/20 transition"
                      >
                        <span className="truncate">{item.label}</span>
                        <span>↗</span>
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Right Visual Showcase with Real Campus Photography */}
            <div className="lg:col-span-6 relative">
              <div className="relative h-[280px] sm:h-[430px] rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-slate-900">
                <Image
                  src="/images/hero-campus.jpg"
                  alt="Bangladeshi School Campus"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />

                {/* Floating Stat Card Top Left */}
                <div className="absolute top-4 left-4 rounded-2xl bg-white/95 backdrop-blur px-4 py-2.5 text-slate-900 shadow-xl flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <ClipboardCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-600">Today&apos;s Attendance</p>
                    <p className="text-sm font-extrabold text-slate-900">96.8% Present</p>
                  </div>
                </div>

                {/* Floating Stat Card Top Right */}
                <div className="hidden sm:flex absolute top-4 right-4 rounded-2xl bg-slate-900/90 backdrop-blur px-3.5 py-2 text-white border border-white/15 shadow-xl items-center gap-2.5">
                  <Award className="h-4 w-4 text-amber-300" />
                  <span className="text-xs font-bold">NCTB GPA 5.00 Ready</span>
                </div>

                {/* Bottom Campus Strip inside Hero Card */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                      LIVE MULTI-TENANT CLOUD
                    </span>
                    <p className="mt-1.5 text-base font-bold text-white">
                      Dhaka Model Academy & Partner Campuses
                    </p>
                    <p className="text-xs text-teal-100">
                      Cloudinary Media CDN • MongoDB Atlas • Instant Transcripts
                    </p>
                  </div>
                  <div className="flex -space-x-2">
                    <Image
                      src="/images/smart-classroom.jpg"
                      alt="Smart Classroom"
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-xl object-cover ring-2 ring-white shadow"
                    />
                    <Image
                      src="/images/library-study.jpg"
                      alt="School Library"
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-xl object-cover ring-2 ring-white shadow"
                    />
                    <Image
                      src="/images/bd-school-assembly.jpg"
                      alt="Morning Assembly"
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-xl object-cover ring-2 ring-white shadow"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Education Boards Trust Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <span className="font-bold uppercase tracking-wider text-slate-700">
            {isBn ? "সকল বোর্ডের কারিকুলাম সমর্থিত" : "Compatible With All Bangladesh Boards"}
          </span>
          <div className="flex flex-wrap gap-3 font-semibold text-slate-700">
            {["Dhaka", "Chattogram", "Rajshahi", "Cumilla", "Sylhet", "Madrasah", "English Version"].map(
              (b) => (
                <span key={b} className="rounded-full bg-slate-100 px-3 py-1">
                  {b}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Campus Life & Digital Transformation Bento Gallery */}
      <section id="campus" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
              {isBn ? "ডিজিটাল ক্যাম্পাস অভিজ্ঞতা" : "Real Campus Impact"}
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isBn
                ? "ক্যাম্পাসের প্রতিটি কার্যক্রম এখন এক আধুনিক প্ল্যাটফর্মে"
                : "Built Around Every Corner of a Bangladeshi School"}
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            {isBn
              ? "সকালের অ্যাসেম্বলি থেকে স্মার্ট ক্লাসরুম, লাইব্রেরি ও পরীক্ষা—সব তথ্য রিয়েল-টাইমে সংরক্ষিত থাকে।"
              : "From morning assembly attendance to smart classroom marks and digital libraries, every workflow stays connected."}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          {/* Large Feature Photo */}
          <div className="md:col-span-6 relative group rounded-3xl overflow-hidden shadow-md border border-slate-200 h-80">
            <Image
              src="/images/smart-classroom.jpg"
              alt="Smart Classroom in Bangladesh"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="rounded-full bg-teal-800 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                Smart Academics
              </span>
              <h3 className="mt-2 text-lg font-extrabold">
                {isBn
                  ? "ডিজিটাল ক্লাসরুম ও NCTB বিষয়ভিত্তিক রুটিন"
                  : "Interactive Classrooms & NCTB Subject Mapping"}
              </h3>
              <p className="mt-1 text-xs text-slate-200">
                CQ, MCQ, Practical & 4th Subject rules tailored for Bangla & English versions.
              </p>
            </div>
          </div>

          {/* Second Feature Photo */}
          <div className="md:col-span-6 relative group rounded-3xl overflow-hidden shadow-md border border-slate-200 h-80">
            <Image
              src="/images/library-study.jpg"
              alt="Students Studying in Library"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-950">
                Student Portal
              </span>
              <h3 className="mt-2 text-lg font-extrabold">
                {isBn
                  ? "শিক্ষার্থী ও অভিভাবকদের জন্য লাইভ রেজাল্ট পোর্টাল"
                  : "Student & Guardian Portal With Instant Transcripts"}
              </h3>
              <p className="mt-1 text-xs text-slate-200">
                Check published GPA, class routine, attendance history, and paid fee receipts anytime.
              </p>
            </div>
          </div>

          {/* Bottom Strip Cards */}
          <div className="md:col-span-5 relative group rounded-3xl overflow-hidden shadow-md border border-slate-200 h-64">
            <Image
              src="/images/bd-school-assembly.jpg"
              alt="Bangladeshi School Assembly"
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <h3 className="text-base font-extrabold">
                {isBn ? "১-ক্লিকে শ্রেণিভিত্তিক হাজিরা" : "One-Click Daily Section Attendance"}
              </h3>
              <p className="text-xs text-slate-200">
                Track Morning & Day shifts with instant absentee remarks.
              </p>
            </div>
          </div>

          <div className="md:col-span-7 relative group rounded-3xl overflow-hidden shadow-md border border-slate-200 h-64">
            <Image
              src="/images/hero-campus.jpg"
              alt="Green School Campus"
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/35 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold">
                  {isBn
                    ? "প্রতিটি স্কুলের জন্য অটোমেটিক পাবলিক ওয়েবসাইট"
                    : "Every School Gets Its Own Public Portal & Online Admission"}
                </h3>
                <p className="text-xs text-teal-100 mt-0.5">
                  Publish circulars, collect admission applications, and verify results by Student ID.
                </p>
              </div>
              <Link
                href="/register-school"
                className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-teal-900 hover:bg-amber-300 transition"
              >
                Create School Site →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive ERP Preview Showcase */}
      <section id="preview" className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
              {isBn ? "বিল্ট-ইন স্মার্ট আউটপুট" : "Interactive System Preview"}
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isBn
                ? "প্রিন্ট-রেডি নম্বরপত্র, বিকাশ রসিদ ও ডিজিটাল আইডি কার্ড"
                : "Print-Ready Documents Built for Bangladeshi Schools"}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2 mb-6">
            {[
              { id: "transcript", label: "NCTB GPA Marksheet", icon: Award },
              { id: "receipt", label: "bKash Fee Receipt", icon: Receipt },
              { id: "idcard", label: "Digital ID Card", icon: IdCard },
              { id: "attendance", label: "Daily Attendance", icon: ClipboardCheck },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setPreviewTab(t.id as typeof previewTab)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  previewTab === t.id
                    ? "bg-teal-700 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <t.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>

          <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
            {previewTab === "transcript" && (
              <div className="rounded-2xl border-2 border-slate-800 bg-white p-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <Image src="/images/emblem-dma.svg" alt="DMA Crest" width={48} height={48} className="h-12 w-12" />
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        DHAKA MODEL ACADEMY
                      </h3>
                      <p className="text-xs text-slate-500">
                        EIIN: 108245 • Dhaka Board • Half-Yearly Examination 2026
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                      GPA: 5.00 (A+)
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1">Merit Rank: #1</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-left">
                        <th className="p-2.5 border border-slate-200">Code</th>
                        <th className="p-2.5 border border-slate-200">Subject</th>
                        <th className="p-2.5 border border-slate-200">CQ</th>
                        <th className="p-2.5 border border-slate-200">MCQ</th>
                        <th className="p-2.5 border border-slate-200">Total</th>
                        <th className="p-2.5 border border-slate-200">Grade / GP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["101", "Bangla", "62", "26", "88/100", "A+ (5.00)"],
                        ["107", "English", "84", "—", "84/100", "A+ (5.00)"],
                        ["109", "Mathematics", "66", "28", "94/100", "A+ (5.00)"],
                        ["136", "Physics (CQ+MCQ+Prac)", "45", "22+24", "91/100", "A+ (5.00)"],
                      ].map((row) => (
                        <tr key={row[0]}>
                          <td className="p-2.5 border border-slate-200">{row[0]}</td>
                          <td className="p-2.5 border border-slate-200 font-bold">{row[1]}</td>
                          <td className="p-2.5 border border-slate-200">{row[2]}</td>
                          <td className="p-2.5 border border-slate-200">{row[3]}</td>
                          <td className="p-2.5 border border-slate-200 font-bold">{row[4]}</td>
                          <td className="p-2.5 border border-slate-200 font-extrabold text-teal-700">
                            {row[5]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {previewTab === "receipt" && (
              <div className="mx-auto max-w-md rounded-2xl border-2 border-slate-800 bg-white p-6 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm">DHAKA MODEL ACADEMY</h3>
                    <p className="text-slate-500">Money Receipt • RCP-2026-8801</p>
                  </div>
                  <span className="rounded bg-pink-100 px-2.5 py-1 font-bold text-pink-700">
                    bKash Paid
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <p>
                    Student: <strong>Ayman Sadiq</strong>
                  </p>
                  <p>
                    ID: <strong>DMA-2026-1001</strong>
                  </p>
                  <p>
                    Class: <strong>Class 10 (Science-A)</strong>
                  </p>
                  <p>
                    Month: <strong>December 2026</strong>
                  </p>
                </div>
                <div className="border-y py-2 space-y-1">
                  <div className="flex justify-between">
                    <span>Monthly Tuition Fee</span>
                    <strong>৳1,800</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>ICT Lab Fee</span>
                    <strong>৳300</strong>
                  </div>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-teal-800">
                  <span>Total Paid (TrxID: BKS8X92KL1)</span>
                  <span>৳2,100</span>
                </div>
              </div>
            )}

            {previewTab === "idcard" && (
              <div className="mx-auto max-w-xs rounded-2xl border-2 border-teal-800 overflow-hidden bg-white text-center shadow-lg">
                <div className="bg-teal-800 text-white py-3 px-4">
                  <p className="text-xs font-extrabold uppercase">Dhaka Model Academy</p>
                  <p className="text-[10px] text-teal-200">STUDENT IDENTITY CARD • 2026</p>
                </div>
                <div className="p-5 space-y-2.5">
                  <Image
                    src="/images/emblem-dma.svg"
                    alt="Student Crest"
                    width={64}
                    height={64}
                    className="mx-auto h-16 w-16 rounded-2xl"
                  />
                  <h4 className="text-sm font-extrabold">Ayman Sadiq (আয়মান সাদিক)</h4>
                  <p className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 font-mono text-xs font-bold text-teal-800">
                    DMA-2026-1001
                  </p>
                  <div className="grid grid-cols-2 gap-1 bg-slate-50 rounded-xl p-2.5 text-left text-[11px]">
                    <span>Class: <strong>10 (Sci-A)</strong></span>
                    <span>Roll: <strong>#1</strong></span>
                    <span>Blood: <strong className="text-rose-600">O+</strong></span>
                    <span>Shift: <strong>Morning</strong></span>
                  </div>
                </div>
              </div>
            )}

            {previewTab === "attendance" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-sm">Class 10 (Science-A) • Morning Shift</h3>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                    4 Present • 1 Absent
                  </span>
                </div>
                {[
                  ["#1", "Ayman Sadiq", "PRESENT"],
                  ["#2", "Tasnim Tabassum", "PRESENT"],
                  ["#3", "Rafid Hasan", "ABSENT (Guardian Notified)"],
                  ["#4", "Mehjabin Rahman", "PRESENT"],
                ].map((r) => (
                  <div key={r[0]} className="flex justify-between items-center rounded-xl bg-slate-50 p-2.5">
                    <span>
                      <strong>{r[0]}</strong> {r[1]}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 font-bold ${
                        r[2] === "PRESENT"
                          ? "bg-emerald-600 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {r[2]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Active Tenant Schools With Visual Campus Banners & Emblems */}
      <section id="schools" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
              {isBn ? "মাল্টি-স্কুল ডিরেক্টরি" : "Live Multi-Tenant Schools"}
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isBn ? "প্ল্যাটফর্মে যুক্ত সক্রিয় প্রতিষ্ঠানসমূহ" : "Schools Running on ShikshaOS BD"}
            </h2>
          </div>
          <Link
            href="/register-school"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Layers className="h-4 w-4 text-amber-300" />
            {isBn ? "নতুন স্কুল যোগ করুন" : "Onboard New School"}
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {schools.map((s, idx) => (
            <div
              key={s._id}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-xl transition flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-teal-900">
                <Image
                  src={
                    s.bannerUrl ||
                    (idx % 2 === 0 ? "/images/hero-campus.jpg" : "/images/smart-classroom.jpg")
                  }
                  alt={s.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <span className="absolute top-4 right-4 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-teal-900 shadow">
                  EIIN: {s.eiin}
                </span>
                <div className="absolute bottom-4 left-5 flex items-center gap-3.5">
                  <Image
                    src={
                      s.logoUrl ||
                      (idx % 2 === 0 ? "/images/emblem-dma.svg" : "/images/emblem-ctg.svg")
                    }
                    alt={`${s.name} Crest`}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-2xl border-2 border-white bg-white p-0.5 shadow-lg"
                  />
                  <div className="text-white">
                    <h3 className="text-lg font-extrabold">{s.name}</h3>
                    <p className="text-xs font-medium text-teal-200">{s.nameBn}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>
                      {s.schoolType} • <strong>{s.board} Board</strong> • Est.{" "}
                      {s.establishedYear || 1998}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>{s.address || `${s.district}, Bangladesh`}</span>
                  </p>
                  {s.principalName && (
                    <p className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Principal: {s.principalName}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <Link
                    href={`/school/${s.slug}`}
                    className="flex-1 rounded-xl bg-teal-700 px-4 py-2.5 text-center text-xs font-bold text-white hover:bg-teal-800 transition"
                  >
                    {isBn ? "পাবলিক ওয়েবসাইট ও রেজাল্ট" : "Visit Public Portal & Results"}
                  </Link>
                  <Link
                    href={`/school/${s.slug}#admission`}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    {isBn ? "ভর্তি আবেদন" : "Online Admission"}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center">
            {isBn ? "বাংলাদেশি স্কুলের জন্য সম্পূর্ণ ERP সমাধান" : "Complete School ERP Suite"}
          </h2>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200 p-6 bg-slate-50/60 hover:bg-white hover:shadow-md transition"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-extrabold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SaaS Pricing in BDT */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isBn ? "সহজ ও সাশ্রয়ী SaaS প্যাকেজ" : "Simple SaaS Pricing in BDT"}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Scale from one pilot school to an entire district network
          </p>
        </div>
        <div className="mt-9 grid gap-6 md:grid-cols-3">
          {[
            {
              plan: "Starter",
              price: "৳1,500",
              limit: "Up to 500 Students",
              features: [
                "Student & Teacher ERP",
                "Daily Attendance",
                "Fee Receipts",
                "Public Notice Board",
              ],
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
                "Cloudinary Media CDN",
                "Custom Domain Ready",
              ],
            },
          ].map((p) => (
            <div
              key={p.plan}
              className={`rounded-3xl p-7 border transition ${
                p.popular
                  ? "border-teal-700 bg-white shadow-xl ring-2 ring-teal-700/15"
                  : "border-slate-200 bg-white hover:shadow-md"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold">{p.plan}</h3>
                {p.popular && (
                  <span className="rounded-full bg-teal-700 px-3 py-0.5 text-[11px] font-bold text-white">
                    Most Popular
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900">{p.price}</span>
                <span className="text-xs text-slate-500">/month</span>
              </div>
              <p className="mt-1 text-xs font-bold text-teal-700">{p.limit}</p>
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
                className="mt-6 block w-full rounded-xl bg-teal-700 py-3 text-center text-xs font-bold text-white hover:bg-teal-800 transition"
              >
                Start with {p.plan}
              </Link>
            </div>
          ))}
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
              <GraduationCap className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">ShikshaOS BD</p>
              <p className="text-xs text-slate-400">
                Multi-Tenant School Management SaaS • Dhaka, Bangladesh
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link href="/school/dhaka-model-academy" className="hover:text-white">
              Demo School Portal
            </Link>
            <Link href="/login" className="hover:text-white">
              ERP Sign In
            </Link>
            <Link href="/register-school" className="hover:text-white">
              Register School
            </Link>
            <span className="inline-flex items-center gap-1 text-teal-300">
              <PhoneCall className="h-3.5 w-3.5" /> +880 1711-002244
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
