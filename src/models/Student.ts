import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStudent extends Document {
  schoolId: mongoose.Types.ObjectId;
  studentId: string;
  rollNo: number;
  name: string;
  nameBn?: string;
  classId: mongoose.Types.ObjectId;
  className: string;
  section: string;
  shift: string;
  version: string;
  group: string;
  session: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  birthRegNo?: string;
  bloodGroup?: string;
  religion: string;
  fatherName: string;
  fatherPhone?: string;
  fatherNid?: string;
  motherName: string;
  motherPhone?: string;
  guardianPhone: string;
  guardianEmail?: string;
  presentAddress: string;
  permanentAddress?: string;
  photoUrl?: string;
  monthlyFee: number;
  waiverPercent: number;
  status: "ACTIVE" | "TC_ISSUED" | "ALUMNI" | "INACTIVE";
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    studentId: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true },
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, trim: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true, index: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    shift: { type: String, default: "Morning" },
    version: { type: String, default: "Bangla" },
    group: { type: String, default: "General" },
    session: { type: String, default: "2026" },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Male" },
    dob: { type: String, required: true },
    birthRegNo: { type: String, trim: true },
    bloodGroup: { type: String, default: "O+" },
    religion: { type: String, default: "Islam" },
    fatherName: { type: String, required: true },
    fatherPhone: { type: String },
    fatherNid: { type: String },
    motherName: { type: String, required: true },
    motherPhone: { type: String },
    guardianPhone: { type: String, required: true },
    guardianEmail: { type: String, lowercase: true, trim: true },
    presentAddress: { type: String, required: true },
    permanentAddress: { type: String },
    photoUrl: { type: String },
    monthlyFee: { type: Number, default: 1200 },
    waiverPercent: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ["ACTIVE", "TC_ISSUED", "ALUMNI", "INACTIVE"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

StudentSchema.index({ schoolId: 1, studentId: 1 }, { unique: true });

export const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);
