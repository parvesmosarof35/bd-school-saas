import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAttendanceRecord {
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  rollNo: number;
  studentName: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "LEAVE";
  remarks?: string;
}

export interface IAttendance extends Document {
  schoolId: mongoose.Types.ObjectId;
  date: string;
  classId: mongoose.Types.ObjectId;
  className: string;
  section: string;
  shift: string;
  takenByName: string;
  records: IAttendanceRecord[];
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    date: { type: String, required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    shift: { type: String, default: "Morning" },
    takenByName: { type: String, required: true },
    records: [
      {
        studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
        studentCode: { type: String, required: true },
        rollNo: { type: Number, required: true },
        studentName: { type: String, required: true },
        status: {
          type: String,
          enum: ["PRESENT", "ABSENT", "LATE", "LEAVE"],
          default: "PRESENT",
        },
        remarks: { type: String },
      },
    ],
  },
  { timestamps: true }
);

AttendanceSchema.index({ schoolId: 1, date: 1, classId: 1, section: 1 }, { unique: true });

export const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);
