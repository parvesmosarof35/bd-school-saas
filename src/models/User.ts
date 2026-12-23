import mongoose, { Schema, Document, Model } from "mongoose";
import type { UserRole } from "@/lib/auth";

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  schoolId?: mongoose.Types.ObjectId;
  studentRefId?: mongoose.Types.ObjectId;
  teacherRefId?: mongoose.Types.ObjectId;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "ACCOUNTANT", "STUDENT", "PARENT"],
      required: true,
    },
    schoolId: { type: Schema.Types.ObjectId, ref: "School", index: true },
    studentRefId: { type: Schema.Types.ObjectId, ref: "Student" },
    teacherRefId: { type: Schema.Types.ObjectId, ref: "Teacher" },
    avatarUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
