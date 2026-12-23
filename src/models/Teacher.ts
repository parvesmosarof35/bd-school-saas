import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITeacher extends Document {
  schoolId: mongoose.Types.ObjectId;
  employeeId: string;
  name: string;
  nameBn?: string;
  designation: string;
  department: string;
  qualification: string;
  mpoIndexNo?: string;
  subjectSpecialty?: string;
  phone: string;
  email: string;
  nid?: string;
  bloodGroup?: string;
  joiningDate: string;
  monthlySalary: number;
  photoUrl?: string;
  status: "ACTIVE" | "ON_LEAVE" | "RESIGNED";
  createdAt: Date;
  updatedAt: Date;
}

const TeacherSchema = new Schema<ITeacher>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    employeeId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, trim: true },
    designation: { type: String, required: true },
    department: { type: String, default: "Academic" },
    qualification: { type: String, default: "M.Sc / M.A, B.Ed" },
    mpoIndexNo: { type: String },
    subjectSpecialty: { type: String },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    nid: { type: String },
    bloodGroup: { type: String, default: "B+" },
    joiningDate: { type: String, required: true },
    monthlySalary: { type: Number, default: 25000 },
    photoUrl: { type: String },
    status: { type: String, enum: ["ACTIVE", "ON_LEAVE", "RESIGNED"], default: "ACTIVE" },
  },
  { timestamps: true }
);

TeacherSchema.index({ schoolId: 1, employeeId: 1 }, { unique: true });

export const Teacher: Model<ITeacher> =
  mongoose.models.Teacher || mongoose.model<ITeacher>("Teacher", TeacherSchema);
