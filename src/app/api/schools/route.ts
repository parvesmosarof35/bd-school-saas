import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { requireApiAuth } from "@/lib/api-guard";
import { School } from "@/models/School";
import { Student } from "@/models/Student";
import { Teacher } from "@/models/Teacher";
import { FeeInvoice } from "@/models/Fee";
import { ClassRoom } from "@/models/Academic";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    await ensureSeeded();

    // Public list of schools (for landing page / school directory) when ?public=1
    if (req.nextUrl.searchParams.get("public") === "1") {
      const schools = await School.find({ status: "ACTIVE" })
        .select(
          "name nameBn slug eiin board schoolType district address principalName establishedYear logoUrl bannerUrl currentSession"
        )
        .sort({ createdAt: 1 })
        .lean();
      return NextResponse.json({ schools });
    }

    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    if (ctx.user.role === "SCHOOL_ADMIN") {
      const school = await School.findById(ctx.schoolId).lean();
      return NextResponse.json({ schools: school ? [school] : [] });
    }

    const schools = await School.find().sort({ createdAt: 1 }).lean();
    const enriched = await Promise.all(
      schools.map(async (s) => {
        const [studentCount, teacherCount, collectedAgg] = await Promise.all([
          Student.countDocuments({ schoolId: s._id, status: "ACTIVE" }),
          Teacher.countDocuments({ schoolId: s._id, status: "ACTIVE" }),
          FeeInvoice.aggregate([
            { $match: { schoolId: s._id } },
            { $group: { _id: null, totalPaid: { $sum: "$paidAmount" } } },
          ]),
        ]);
        return {
          ...s,
          studentCount,
          teacherCount,
          totalCollectedBDT: collectedAgg[0]?.totalPaid || 0,
        };
      })
    );

    return NextResponse.json({ schools: enriched });
  } catch (err) {
    console.error("Schools GET error:", err);
    return NextResponse.json({ error: "Failed to load schools" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const baseSlug = String(body.slug || body.name || "school")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const existingSlug = await School.findOne({ slug: baseSlug });
    const slug = existingSlug ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

    const school = await School.create({
      name: body.name,
      nameBn: body.nameBn || body.name,
      slug,
      eiin: body.eiin,
      board: body.board || "Dhaka",
      schoolType: body.schoolType || "School & College",
      division: body.division || "Dhaka",
      district: body.district || "Dhaka",
      address: body.address || "Dhaka, Bangladesh",
      phone: body.phone || "01700-000000",
      email: body.email,
      principalName: body.principalName || "Principal",
      plan: body.plan || "STANDARD",
      studentLimit: Number(body.studentLimit) || 1500,
      smsBalance: Number(body.smsBalance) || 1000,
      monthlyPlanFeeBDT: Number(body.monthlyPlanFeeBDT) || 3500,
      status: "ACTIVE",
    });

    // Default starter classes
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
    ]);

    if (body.adminEmail && body.adminPassword) {
      const existingUser = await User.findOne({ email: body.adminEmail.toLowerCase() });
      if (!existingUser) {
        await User.create({
          name: body.principalName || "School Admin",
          email: body.adminEmail.toLowerCase(),
          phone: body.phone,
          passwordHash: await hashPassword(body.adminPassword),
          role: "SCHOOL_ADMIN",
          schoolId: school._id,
        });
      }
    }

    return NextResponse.json({ school }, { status: 201 });
  } catch (err) {
    console.error("Schools POST error:", err);
    return NextResponse.json({ error: "Failed to create school" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const targetId = ctx.user.role === "SUPER_ADMIN" && body._id ? body._id : ctx.schoolId;

    const allowedUpdate: Record<string, unknown> = {
      name: body.name,
      nameBn: body.nameBn,
      eiin: body.eiin,
      board: body.board,
      schoolType: body.schoolType,
      establishedYear: body.establishedYear,
      division: body.division,
      district: body.district,
      address: body.address,
      phone: body.phone,
      email: body.email,
      website: body.website,
      logoUrl: body.logoUrl,
      bannerUrl: body.bannerUrl,
      principalName: body.principalName,
      principalMessage: body.principalMessage,
      currentSession: body.currentSession,
      primaryColor: body.primaryColor,
    };

    if (ctx.user.role === "SUPER_ADMIN") {
      if (body.plan) allowedUpdate.plan = body.plan;
      if (body.status) allowedUpdate.status = body.status;
      if (body.studentLimit !== undefined) allowedUpdate.studentLimit = Number(body.studentLimit);
      if (body.smsBalance !== undefined) allowedUpdate.smsBalance = Number(body.smsBalance);
      if (body.monthlyPlanFeeBDT !== undefined) {
        allowedUpdate.monthlyPlanFeeBDT = Number(body.monthlyPlanFeeBDT);
      }
    }

    Object.keys(allowedUpdate).forEach(
      (k) => allowedUpdate[k] === undefined && delete allowedUpdate[k]
    );

    const updated = await School.findByIdAndUpdate(targetId, allowedUpdate, { new: true }).lean();
    return NextResponse.json({ school: updated });
  } catch (err) {
    console.error("Schools PATCH error:", err);
    return NextResponse.json({ error: "Failed to update school" }, { status: 500 });
  }
}
