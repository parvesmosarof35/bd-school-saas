import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, type SessionPayload, type UserRole } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { School } from "@/models/School";

export interface AuthContext {
  user: SessionPayload;
  schoolId: string;
}

export async function requireApiAuth(
  req: NextRequest,
  allowedRoles?: UserRole[]
): Promise<{ ctx?: AuthContext; error?: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  await dbConnect();

  let schoolId = user.schoolId || "";

  // Super Admin can pass ?schoolId=... or x-school-id header to manage any tenant school
  if (user.role === "SUPER_ADMIN") {
    const requestedSchoolId =
      req.headers.get("x-school-id") || req.nextUrl.searchParams.get("schoolId");
    if (requestedSchoolId) {
      schoolId = requestedSchoolId;
    } else if (!schoolId) {
      const firstSchool = await School.findOne().sort({ createdAt: 1 }).lean();
      if (firstSchool) {
        schoolId = String(firstSchool._id);
      }
    }
  }

  if (!schoolId && user.role !== "SUPER_ADMIN") {
    return {
      error: NextResponse.json({ error: "No school assigned to account" }, { status: 400 }),
    };
  }

  return { ctx: { user, schoolId } };
}
