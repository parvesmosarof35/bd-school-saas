import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotice extends Document {
  schoolId: mongoose.Types.ObjectId;
  title: string;
  titleBn?: string;
  category: "GENERAL" | "EXAM" | "ADMISSION" | "HOLIDAY" | "URGENT";
  body: string;
  attachmentUrl?: string;
  isPublic: boolean;
  isPinned: boolean;
  publishedBy: string;
  publishDate: string;
  createdAt: Date;
  updatedAt: Date;
}

const NoticeSchema = new Schema<INotice>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    title: { type: String, required: true, trim: true },
    titleBn: { type: String, trim: true },
    category: {
      type: String,
      enum: ["GENERAL", "EXAM", "ADMISSION", "HOLIDAY", "URGENT"],
      default: "GENERAL",
    },
    body: { type: String, required: true },
    attachmentUrl: { type: String },
    isPublic: { type: Boolean, default: true },
    isPinned: { type: Boolean, default: false },
    publishedBy: { type: String, default: "Principal" },
    publishDate: { type: String, required: true },
  },
  { timestamps: true }
);

export const Notice: Model<INotice> =
  mongoose.models.Notice || mongoose.model<INotice>("Notice", NoticeSchema);
