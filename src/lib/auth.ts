import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

export type UserRole =
  | "SUPER_ADMIN"
  | "SCHOOL_ADMIN"
  | "TEACHER"
  | "ACCOUNTANT"
  | "STUDENT"
  | "PARENT";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  schoolId?: string;
  schoolSlug?: string;
  schoolName?: string;
  studentRefId?: string;
  teacherRefId?: string;
}

export const AUTH_COOKIE_NAME = "shiksha_bd_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "shiksha-bd-school-saas-fallback-secret-2026";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.role) return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function isStaffRole(role: UserRole): boolean {
  return ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "ACCOUNTANT"].includes(role);
}

export function isAdminRole(role: UserRole): boolean {
  return ["SUPER_ADMIN", "SCHOOL_ADMIN"].includes(role);
}
