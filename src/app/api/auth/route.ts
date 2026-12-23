import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import {
  AUTH_COOKIE_NAME,
  getSessionUser,
  hashPassword,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { User } from "@/models/User";
import { School } from "@/models/School";
import { ClassRoom } from "@/models/Academic";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: session });
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    await ensureSeeded();

    const body = await req.json();
    const { action } = body;

    if (action === "logout") {
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(AUTH_COOKIE_NAME);
      return res;
    }

    if (action === "register_school") {
      const {
        schoolName,
        schoolNameBn,
        eiin,
        board,
        schoolType,
        address,
        phone,
        email,
        principalName,
        adminPassword,
        plan,
      } = body;

      if (!schoolName || !eiin || !email || !adminPassword || !principalName) {
        return NextResponse.json(
          { error: "Required fields missing" },
          { status: 400 }
        );
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 }
        );
      }

      const baseSlug = String(schoolName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const slug = `${baseSlug || "school"}-${Math.floor(100 + Math.random() * 900)}`;

      const planFees: Record<string, { fee: number; limit: number }> = {
        STARTER: { fee: 1500, limit: 500 },
        STANDARD: { fee: 3500, limit: 1500 },
        ENTERPRISE: { fee: 5500, limit: 5000 },
      };
      const selectedPlan = planFees[plan] ? plan : "STANDARD";

      const school = await School.create({
        name: schoolName,
        nameBn: schoolNameBn || schoolName,
        slug,
        eiin,
        board: board || "Dhaka",
        schoolType: schoolType || "School & College",
        address: address || "Dhaka, Bangladesh",
        phone: phone || "01700-000000",
        email: email.toLowerCase(),
        principalName,
        plan: selectedPlan,
        status: "ACTIVE",
        studentLimit: planFees[selectedPlan].limit,
        monthlyPlanFeeBDT: planFees[selectedPlan].fee,
        smsBalance: 500,
      });

      // Seed starter classes for the new school
      await ClassRoom.create([
        {
          schoolId: school._id,
          name: "Class 6",
          nameBn: "ষষ্ঠ শ্রেণি",
          numericLevel: 6,
          sections: ["A", "B"],
          shifts: ["Morning"],
          monthlyTuitionFee: 1000,
        },
        {
          schoolId: school._id,
          name: "Class 7",
          nameBn: "সপ্তম শ্রেণি",
          numericLevel: 7,
          sections: ["A"],
          shifts: ["Morning"],
          monthlyTuitionFee: 1100,
        },
        {
          schoolId: school._id,
          name: "Class 8",
          nameBn: "অষ্টম শ্রেণি",
          numericLevel: 8,
          sections: ["A"],
          shifts: ["Morning"],
          monthlyTuitionFee: 1200,
        },
      ]);

      const passwordHash = await hashPassword(adminPassword);
      const user = await User.create({
        name: principalName,
        email: email.toLowerCase(),
        phone,
        passwordHash,
        role: "SCHOOL_ADMIN",
        schoolId: school._id,
      });

      const token = await signSessionToken({
        userId: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
        schoolId: String(school._id),
        schoolSlug: school.slug,
        schoolName: school.name,
      });

      const res = NextResponse.json({
        user: {
          userId: String(user._id),
          email: user.email,
          name: user.name,
          role: user.role,
          schoolId: String(school._id),
          schoolSlug: school.slug,
          schoolName: school.name,
        },
        school,
      });
      res.cookies.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    // Standard login (supports demoRole quick-login or email + password)
    const { email, password, demoEmail } = body;
    const lookupEmail = (demoEmail || email || "").toLowerCase().trim();
    if (!lookupEmail) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await User.findOne({ email: lookupEmail, isActive: true });
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (!demoEmail) {
      if (!password) {
        return NextResponse.json({ error: "Password is required" }, { status: 400 });
      }
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    }

    let schoolSlug: string | undefined;
    let schoolName: string | undefined;
    if (user.schoolId) {
      const school = await School.findById(user.schoolId).lean();
      if (school) {
        if (school.status === "SUSPENDED" && user.role !== "SUPER_ADMIN") {
          return NextResponse.json(
            { error: "This school subscription is currently suspended." },
            { status: 403 }
          );
        }
        schoolSlug = school.slug;
        schoolName = school.name;
      }
    }

    const sessionPayload = {
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      schoolId: user.schoolId ? String(user.schoolId) : undefined,
      schoolSlug,
      schoolName,
      studentRefId: user.studentRefId ? String(user.studentRefId) : undefined,
      teacherRefId: user.teacherRefId ? String(user.teacherRefId) : undefined,
    };

    const token = await signSessionToken(sessionPayload);
    const res = NextResponse.json({ user: sessionPayload });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Auth error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
