import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISchool extends Document {
  name: string;
  nameBn: string;
  slug: string;
  eiin: string;
  schoolCode?: string;
  board: string;
  schoolType: string;
  establishedYear: number;
  division: string;
  district: string;
  upazila?: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  bannerUrl?: string;
  principalName: string;
  principalMessage?: string;
  shifts: string[];
  currentSession: string;
  plan: "STARTER" | "STANDARD" | "ENTERPRISE";
  status: "ACTIVE" | "TRIAL" | "SUSPENDED";
  studentLimit: number;
  smsBalance: number;
  monthlyPlanFeeBDT: number;
  primaryColor: string;
  createdAt: Date;
  updatedAt: Date;
}

const SchoolSchema = new Schema<ISchool>(
  {
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    eiin: { type: String, required: true, trim: true },
    schoolCode: { type: String, trim: true },
    board: { type: String, default: "Dhaka" },
    schoolType: { type: String, default: "School & College" },
    establishedYear: { type: Number, default: 1998 },
    division: { type: String, default: "Dhaka" },
    district: { type: String, default: "Dhaka" },
    upazila: { type: String, default: "Dhanmondi" },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    website: { type: String },
    logoUrl: { type: String },
    bannerUrl: { type: String },
    principalName: { type: String, required: true },
    principalMessage: { type: String },
    shifts: { type: [String], default: ["Morning", "Day"] },
    currentSession: { type: String, default: "2026" },
    plan: { type: String, enum: ["STARTER", "STANDARD", "ENTERPRISE"], default: "STANDARD" },
    status: { type: String, enum: ["ACTIVE", "TRIAL", "SUSPENDED"], default: "ACTIVE" },
    studentLimit: { type: Number, default: 1500 },
    smsBalance: { type: Number, default: 2500 },
    monthlyPlanFeeBDT: { type: Number, default: 3500 },
    primaryColor: { type: String, default: "#0f766e" },
  },
  { timestamps: true }
);

export const School: Model<ISchool> =
  mongoose.models.School || mongoose.model<ISchool>("School", SchoolSchema);
