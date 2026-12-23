"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useApp();
  const [email, setEmail] = useState("principal@dhakamodel.edu.bd");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      await refreshUser();
      if (data.user.role === "SUPER_ADMIN") router.push("/super-admin");
      else if (data.user.role === "STUDENT" || data.user.role === "PARENT") router.push("/portal");
      else router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Left Visual Campus Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-teal-950 text-white flex-col justify-between p-12">
        <Image
          src="/images/smart-classroom.jpg"
          alt="Bangladeshi Smart Classroom"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-950 via-teal-950/60 to-teal-950/40" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white shadow-lg">
            <GraduationCap className="h-6 w-6 text-amber-300" />
          </div>
          <div>
            <p className="text-lg font-extrabold">ShikshaOS BD</p>
            <p className="text-xs text-teal-200">Multi-Tenant School Cloud ERP</p>
          </div>
        </div>

        <div className="relative space-y-5 max-w-lg">
          <h2 className="text-3xl font-extrabold leading-snug">
            Empowering Bangladeshi Schools With Smart Digital Administration
          </h2>
          <div className="space-y-2.5 text-sm text-teal-100">
            {[
              "Instant NCTB CQ + MCQ + Practical GPA Tabulation",
              "bKash, Nagad & Cash Fee Collection With Printable Receipts",
              "Isolated Workspaces for Unlimited Partner Schools",
            ].map((pt) => (
              <div key={pt} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-teal-200/80">
          Trusted by Dhaka Model Academy & Chattogram Crescent High School
        </p>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-6 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
          <div className="flex items-center gap-3 mb-6">
            <Image
              src="/images/emblem-dma.svg"
              alt="Crest"
              width={44}
              height={44}
              className="h-11 w-11 rounded-xl border border-slate-200 p-0.5"
            />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Sign In to ShikshaOS</h1>
              <p className="text-xs text-slate-500">School ERP, Teacher & Student Portal</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-bold text-slate-500 mb-2.5">
              Quick Fill Demo Accounts (password: admin123):
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {[
                { label: "Principal (DMA)", email: "principal@dhakamodel.edu.bd" },
                { label: "SaaS Super Admin", email: "superadmin@shikshaos.bd" },
                { label: "Teacher Portal", email: "teacher@dhakamodel.edu.bd" },
                { label: "Accountant", email: "accounts@dhakamodel.edu.bd" },
                { label: "Student Portal", email: "student@dhakamodel.edu.bd" },
                { label: "Ctg Crescent", email: "admin@ctgcrescent.edu.bd" },
              ].map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword("admin123");
                  }}
                  className="rounded-xl border border-slate-200 px-2.5 py-2 text-left hover:border-teal-600 hover:bg-teal-50 font-semibold text-slate-700 transition"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-slate-600">
            <Link href="/" className="hover:underline font-medium">
              ← Back to Home
            </Link>
            <Link href="/register-school" className="font-bold text-teal-700 hover:underline">
              Register New School
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
