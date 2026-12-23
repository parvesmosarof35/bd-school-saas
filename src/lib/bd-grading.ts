export const BD_BOARDS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Cumilla",
  "Jashore",
  "Sylhet",
  "Barishal",
  "Dinajpur",
  "Mymensingh",
  "Madrasah",
  "Technical",
] as const;

export const BD_SCHOOL_TYPES = [
  "Secondary School",
  "School & College",
  "Primary School",
  "Kindergarten",
  "Madrasah (Dakhil/Alim)",
] as const;

export const BD_DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

export const BD_SHIFTS = ["Morning", "Day"] as const;
export const BD_VERSIONS = ["Bangla", "English"] as const;
export const BD_GROUPS = ["General", "Science", "Business Studies", "Humanities"] as const;
export const BD_BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;

export interface GradeResult {
  percentage: number;
  letterGrade: string;
  gradePoint: number;
  passed: boolean;
}

/**
 * Official Bangladesh Education Board (NCTB) grading scale:
 * 80-100: A+ (5.00), 70-79: A (4.00), 60-69: A- (3.50),
 * 50-59: B (3.00), 40-49: C (2.00), 33-39: D (1.00), 0-32: F (0.00)
 */
export function calculateSubjectGrade(
  obtained: number,
  totalMax: number,
  passMark?: number
): GradeResult {
  const safeMax = totalMax > 0 ? totalMax : 100;
  const pct = Math.round((obtained / safeMax) * 1000) / 10;
  const minPass = passMark ?? Math.ceil(safeMax * 0.33);

  if (obtained < minPass || pct < 33) {
    return { percentage: pct, letterGrade: "F", gradePoint: 0.0, passed: false };
  }
  if (pct >= 80) return { percentage: pct, letterGrade: "A+", gradePoint: 5.0, passed: true };
  if (pct >= 70) return { percentage: pct, letterGrade: "A", gradePoint: 4.0, passed: true };
  if (pct >= 60) return { percentage: pct, letterGrade: "A-", gradePoint: 3.5, passed: true };
  if (pct >= 50) return { percentage: pct, letterGrade: "B", gradePoint: 3.0, passed: true };
  if (pct >= 40) return { percentage: pct, letterGrade: "C", gradePoint: 2.0, passed: true };
  return { percentage: pct, letterGrade: "D", gradePoint: 1.0, passed: true };
}

export interface SubjectMarkInput {
  obtained: number;
  maxMarks: number;
  passMark?: number;
  isOptional?: boolean;
}

export function calculateOverallGPA(subjects: SubjectMarkInput[]): {
  gpa: number;
  overallGrade: string;
  passed: boolean;
  totalObtained: number;
  totalMax: number;
} {
  if (!subjects.length) {
    return { gpa: 0, overallGrade: "F", passed: false, totalObtained: 0, totalMax: 0 };
  }

  let compulsoryCount = 0;
  let totalPoints = 0;
  let optionalBonus = 0;
  let failedCompulsory = false;
  let totalObtained = 0;
  let totalMax = 0;

  for (const sub of subjects) {
    totalObtained += sub.obtained;
    totalMax += sub.maxMarks;
    const g = calculateSubjectGrade(sub.obtained, sub.maxMarks, sub.passMark);

    if (sub.isOptional) {
      if (g.gradePoint > 2.0) {
        optionalBonus += g.gradePoint - 2.0;
      }
    } else {
      compulsoryCount += 1;
      if (!g.passed) {
        failedCompulsory = true;
      }
      totalPoints += g.gradePoint;
    }
  }

  if (failedCompulsory || compulsoryCount === 0) {
    return { gpa: 0.0, overallGrade: "F", passed: false, totalObtained, totalMax };
  }

  const rawGpa = Math.min(5.0, (totalPoints + optionalBonus) / compulsoryCount);
  const gpa = Math.round(rawGpa * 100) / 100;

  let overallGrade = "D";
  if (gpa === 5.0) overallGrade = "A+";
  else if (gpa >= 4.0) overallGrade = "A";
  else if (gpa >= 3.5) overallGrade = "A-";
  else if (gpa >= 3.0) overallGrade = "B";
  else if (gpa >= 2.0) overallGrade = "C";

  return { gpa, overallGrade, passed: true, totalObtained, totalMax };
}

export function formatBDT(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString("en-IN")}`;
}
