import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHomeworkSubmission {
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  note: string;
  attachmentUrl?: string;
  status: "SUBMITTED" | "CHECKED";
  teacherFeedback?: string;
  submittedAt: Date;
}

export interface IHomework extends Document {
  schoolId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  className: string;
  section: string;
  subjectName: string;
  title: string;
  description: string;
  attachmentUrl?: string;
  dueDate: string;
  teacherName: string;
  submissions: IHomeworkSubmission[];
  createdAt: Date;
}

const HomeworkSchema = new Schema<IHomework>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    subjectName: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    attachmentUrl: { type: String },
    dueDate: { type: String, required: true },
    teacherName: { type: String, required: true },
    submissions: [
      {
        studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
        studentCode: { type: String, required: true },
        studentName: { type: String, required: true },
        note: { type: String, required: true },
        attachmentUrl: { type: String },
        status: { type: String, enum: ["SUBMITTED", "CHECKED"], default: "SUBMITTED" },
        teacherFeedback: { type: String },
        submittedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Homework: Model<IHomework> =
  mongoose.models.Homework || mongoose.model<IHomework>("Homework", HomeworkSchema);

export interface IStudyMaterial extends Document {
  schoolId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  className: string;
  subjectName: string;
  title: string;
  materialType: "LECTURE_NOTE" | "SYLLABUS" | "WORKSHEET" | "VIDEO_LINK";
  description: string;
  fileUrl?: string;
  uploadedBy: string;
  createdAt: Date;
}

const StudyMaterialSchema = new Schema<IStudyMaterial>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom", required: true },
    className: { type: String, required: true },
    subjectName: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    materialType: {
      type: String,
      enum: ["LECTURE_NOTE", "SYLLABUS", "WORKSHEET", "VIDEO_LINK"],
      default: "LECTURE_NOTE",
    },
    description: { type: String, default: "" },
    fileUrl: { type: String },
    uploadedBy: { type: String, required: true },
  },
  { timestamps: true }
);

export const StudyMaterial: Model<IStudyMaterial> =
  mongoose.models.StudyMaterial || mongoose.model<IStudyMaterial>("StudyMaterial", StudyMaterialSchema);

export interface ILeaveRequest extends Document {
  schoolId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  className: string;
  section: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedBy?: string;
  createdAt: Date;
}

const LeaveRequestSchema = new Schema<ILeaveRequest>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    studentCode: { type: String, required: true },
    studentName: { type: String, required: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    fromDate: { type: String, required: true },
    toDate: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    reviewedBy: { type: String },
  },
  { timestamps: true }
);

export const LeaveRequest: Model<ILeaveRequest> =
  mongoose.models.LeaveRequest || mongoose.model<ILeaveRequest>("LeaveRequest", LeaveRequestSchema);

export interface IClassReply {
  authorName: string;
  authorRole: string;
  message: string;
  createdAt: Date;
}

export interface IClassMessage extends Document {
  schoolId: mongoose.Types.ObjectId;
  classId?: mongoose.Types.ObjectId;
  className: string;
  subjectName?: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  topic: string;
  message: string;
  attachmentUrl?: string;
  replies: IClassReply[];
  createdAt: Date;
}

const ClassMessageSchema = new Schema<IClassMessage>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "ClassRoom" },
    className: { type: String, default: "All Classes" },
    subjectName: { type: String },
    authorName: { type: String, required: true },
    authorRole: { type: String, required: true },
    authorAvatar: { type: String },
    topic: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    attachmentUrl: { type: String },
    replies: [
      {
        authorName: { type: String, required: true },
        authorRole: { type: String, required: true },
        message: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const ClassMessage: Model<IClassMessage> =
  mongoose.models.ClassMessage || mongoose.model<IClassMessage>("ClassMessage", ClassMessageSchema);
