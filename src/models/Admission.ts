import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAdmission extends Document {
  schoolId: mongoose.Types.ObjectId;
  applicationNo: string;
  studentName: string;
  studentNameBn?: string;
  desiredClassId: mongoose.Types.ObjectId;
  desiredClassName: string;
  shift: string;
  version: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  birthRegNo?: string;
  bloodGroup?: string;
  religion: string;
  fatherName: string;
  motherName: string;
  guardianPhone: string;
  email?: string;
  previousSchool?: string;
  address: string;
  photoUrl?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AdmissionSchema = new Schema<IAdmission>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    applicationNo: { type: String, required: true, trim: true },
    studentName: { type: String, required: true, trim: true },
    studentNameBn: { type: String, trim: true },
    desiredClassId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true },
    desiredClassName: { type: String, required: true },
    shift: { type: String, default: "Morning" },
    version: { type: String, default: "Bangla" },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Male" },
    dob: { type: String, required: true },
    birthRegNo: { type: String },
    bloodGroup: { type: String, default: "B+" },
    religion: { type: String, default: "Islam" },
    fatherName: { type: String, required: true },
    motherName: { type: String, required: true },
    guardianPhone: { type: String, required: true },
    email: { type: String },
    previousSchool: { type: String },
    address: { type: String, required: true },
    photoUrl: { type: String },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Admission: Model<IAdmission> =
  mongoose.models.Admission || mongoose.model<IAdmission>("Admission", AdmissionSchema);
