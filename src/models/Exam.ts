import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExam extends Document {
  schoolId: mongoose.Types.ObjectId;
  title: string;
  titleBn?: string;
  examType: "HALF_YEARLY" | "ANNUAL" | "PRE_TEST" | "TEST" | "MODEL_TEST";
  session: string;
  startDate: string;
  endDate: string;
  isPublished: boolean;
  createdAt: Date;
}

const ExamSchema = new Schema<IExam>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    title: { type: String, required: true, trim: true },
    titleBn: { type: String, trim: true },
    examType: {
      type: String,
      enum: ["HALF_YEARLY", "ANNUAL", "PRE_TEST", "TEST", "MODEL_TEST"],
      default: "HALF_YEARLY",
    },
    session: { type: String, default: "2026" },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Exam: Model<IExam> =
  mongoose.models.Exam || mongoose.model<IExam>("Exam", ExamSchema);

export interface ISubjectMark {
  subjectId: mongoose.Types.ObjectId;
  subjectName: string;
  subjectCode: string;
  cq: number;
  mcq: number;
  practical: number;
  totalObtained: number;
  maxMarks: number;
  passMark: number;
  letterGrade: string;
  gradePoint: number;
  isOptional: boolean;
}

export interface IExamMark extends Document {
  schoolId: mongoose.Types.ObjectId;
  examId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  className: string;
  section: string;
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  rollNo: number;
  marks: ISubjectMark[];
  totalObtained: number;
  totalMax: number;
  gpa: number;
  overallGrade: string;
  passed: boolean;
  meritRank?: number;
  updatedAt: Date;
}

const ExamMarkSchema = new Schema<IExamMark>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    examId: { type: Schema.Types.ObjectId, ref: "Exam", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    studentCode: { type: String, required: true },
    studentName: { type: String, required: true },
    rollNo: { type: Number, required: true },
    marks: [
      {
        subjectId: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
        subjectName: { type: String, required: true },
        subjectCode: { type: String, required: true },
        cq: { type: Number, default: 0 },
        mcq: { type: Number, default: 0 },
        practical: { type: Number, default: 0 },
        totalObtained: { type: Number, default: 0 },
        maxMarks: { type: Number, default: 100 },
        passMark: { type: Number, default: 33 },
        letterGrade: { type: String, default: "F" },
        gradePoint: { type: Number, default: 0 },
        isOptional: { type: Boolean, default: false },
      },
    ],
    totalObtained: { type: Number, default: 0 },
    totalMax: { type: Number, default: 0 },
    gpa: { type: Number, default: 0 },
    overallGrade: { type: String, default: "F" },
    passed: { type: Boolean, default: false },
    meritRank: { type: Number },
  },
  { timestamps: true }
);

ExamMarkSchema.index({ schoolId: 1, examId: 1, studentId: 1 }, { unique: true });

export const ExamMark: Model<IExamMark> =
  mongoose.models.ExamMark || mongoose.model<IExamMark>("ExamMark", ExamMarkSchema);
