import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClassRoom extends Document {
  schoolId: mongoose.Types.ObjectId;
  name: string;
  nameBn: string;
  numericLevel: number;
  sections: string[];
  shifts: string[];
  monthlyTuitionFee: number;
  session: string;
  createdAt: Date;
}

const ClassRoomSchema = new Schema<IClassRoom>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, required: true, trim: true },
    numericLevel: { type: Number, required: true },
    sections: { type: [String], default: ["A"] },
    shifts: { type: [String], default: ["Morning"] },
    monthlyTuitionFee: { type: Number, default: 1200 },
    session: { type: String, default: "2026" },
  },
  { timestamps: true }
);

export const ClassRoom: Model<IClassRoom> =
  mongoose.models.ClassRoom || mongoose.model<IClassRoom>("ClassRoom", ClassRoomSchema);

export interface ISubject extends Document {
  schoolId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  className: string;
  name: string;
  nameBn: string;
  code: string;
  cqMax: number;
  mcqMax: number;
  practicalMax: number;
  totalMax: number;
  passMark: number;
  isOptional: boolean;
  teacherName?: string;
}

const SubjectSchema = new Schema<ISubject>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true, index: true },
    className: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true },
    cqMax: { type: Number, default: 70 },
    mcqMax: { type: Number, default: 30 },
    practicalMax: { type: Number, default: 0 },
    totalMax: { type: Number, default: 100 },
    passMark: { type: Number, default: 33 },
    isOptional: { type: Boolean, default: false },
    teacherName: { type: String },
  },
  { timestamps: true }
);

export const Subject: Model<ISubject> =
  mongoose.models.Subject || mongoose.model<ISubject>("Subject", SubjectSchema);

export interface IRoutineSlot extends Document {
  schoolId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  className: string;
  section: string;
  shift: string;
  dayOfWeek: "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday";
  periodNo: number;
  startTime: string;
  endTime: string;
  subjectName: string;
  teacherName: string;
  roomNo: string;
}

const RoutineSlotSchema = new Schema<IRoutineSlot>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true, index: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    shift: { type: String, default: "Morning" },
    dayOfWeek: {
      type: String,
      enum: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      required: true,
    },
    periodNo: { type: Number, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    subjectName: { type: String, required: true },
    teacherName: { type: String, required: true },
    roomNo: { type: String, default: "101" },
  },
  { timestamps: true }
);

export const RoutineSlot: Model<IRoutineSlot> =
  mongoose.models.RoutineSlot || mongoose.model<IRoutineSlot>("RoutineSlot", RoutineSlotSchema);
