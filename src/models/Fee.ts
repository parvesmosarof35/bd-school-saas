import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFeeItem {
  title: string;
  amount: number;
}

export interface IFeeInvoice extends Document {
  schoolId: mongoose.Types.ObjectId;
  invoiceNo: string;
  studentId: mongoose.Types.ObjectId;
  studentCode: string;
  studentName: string;
  className: string;
  section: string;
  month: string;
  session: string;
  items: IFeeItem[];
  subtotal: number;
  waiverAmount: number;
  totalPayable: number;
  paidAmount: number;
  dueAmount: number;
  status: "UNPAID" | "PARTIAL" | "PAID";
  dueDate: string;
  paymentMethod?: "CASH" | "BKASH" | "NAGAD" | "ROCKET" | "BANK" | "CARD";
  transactionId?: string;
  receiptNo?: string;
  paidAt?: Date;
  collectedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FeeInvoiceSchema = new Schema<IFeeInvoice>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    invoiceNo: { type: String, required: true, trim: true },
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    studentCode: { type: String, required: true },
    studentName: { type: String, required: true },
    className: { type: String, required: true },
    section: { type: String, default: "A" },
    month: { type: String, required: true },
    session: { type: String, default: "2026" },
    items: [
      {
        title: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    waiverAmount: { type: Number, default: 0 },
    totalPayable: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, required: true },
    status: { type: String, enum: ["UNPAID", "PARTIAL", "PAID"], default: "UNPAID" },
    dueDate: { type: String, required: true },
    paymentMethod: { type: String, enum: ["CASH", "BKASH", "NAGAD", "ROCKET", "BANK", "CARD"] },
    transactionId: { type: String },
    receiptNo: { type: String },
    paidAt: { type: Date },
    collectedBy: { type: String },
  },
  { timestamps: true }
);

FeeInvoiceSchema.index({ schoolId: 1, invoiceNo: 1 }, { unique: true });

export const FeeInvoice: Model<IFeeInvoice> =
  mongoose.models.FeeInvoice || mongoose.model<IFeeInvoice>("FeeInvoice", FeeInvoiceSchema);

export interface ILedgerEntry extends Document {
  schoolId: mongoose.Types.ObjectId;
  type: "INCOME" | "EXPENSE";
  category: string;
  title: string;
  amount: number;
  date: string;
  paymentMethod: string;
  referenceNo?: string;
  recordedBy: string;
  createdAt: Date;
}

const LedgerEntrySchema = new Schema<ILedgerEntry>(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true, index: true },
    type: { type: String, enum: ["INCOME", "EXPENSE"], required: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: String, required: true },
    paymentMethod: { type: String, default: "CASH" },
    referenceNo: { type: String },
    recordedBy: { type: String, required: true },
  },
  { timestamps: true }
);

export const LedgerEntry: Model<ILedgerEntry> =
  mongoose.models.LedgerEntry || mongoose.model<ILedgerEntry>("LedgerEntry", LedgerEntrySchema);
