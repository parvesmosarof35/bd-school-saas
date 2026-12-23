import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { FeeInvoice, LedgerEntry } from "@/models/Fee";
import { Student } from "@/models/Student";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const invoiceFilter: Record<string, unknown> = { schoolId: ctx.schoolId };
    if (ctx.user.role === "STUDENT" && ctx.user.studentRefId) {
      invoiceFilter.studentId = ctx.user.studentRefId;
    }

    const [invoices, ledger] = await Promise.all([
      FeeInvoice.find(invoiceFilter).sort({ createdAt: -1 }).limit(100).lean(),
      ctx.user.role === "STUDENT"
        ? Promise.resolve([])
        : LedgerEntry.find({ schoolId: ctx.schoolId }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);

    return NextResponse.json({ invoices, ledger });
  } catch (err) {
    console.error("Fees GET error:", err);
    return NextResponse.json({ error: "Failed to load fees" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, [
      "SUPER_ADMIN",
      "SCHOOL_ADMIN",
      "ACCOUNTANT",
    ]);
    if (error || !ctx) return error!;

    const body = await req.json();

    if (body.action === "generate_bulk") {
      const { classId, month, extraFeeTitle, extraFeeAmount, dueDate } = body;
      const students = await Student.find({
        schoolId: ctx.schoolId,
        status: "ACTIVE",
        ...(classId ? { classId } : {}),
      }).lean();

      const existingCount = await FeeInvoice.countDocuments({ schoolId: ctx.schoolId });
      let createdCount = 0;

      for (let i = 0; i < students.length; i++) {
        const st = students[i];
        const exists = await FeeInvoice.findOne({
          schoolId: ctx.schoolId,
          studentId: st._id,
          month,
        }).lean();
        if (exists) continue;

        const items = [{ title: "Monthly Tuition Fee", amount: st.monthlyFee || 1200 }];
        if (extraFeeTitle && Number(extraFeeAmount) > 0) {
          items.push({ title: extraFeeTitle, amount: Number(extraFeeAmount) });
        }
        const subtotal = items.reduce((sum, it) => sum + it.amount, 0);
        const waiverAmount = Math.round(((st.monthlyFee || 0) * (st.waiverPercent || 0)) / 100);
        const totalPayable = Math.max(0, subtotal - waiverAmount);
        const invoiceNo = `INV-${st.session || "2026"}-${String(
          existingCount + createdCount + 1
        ).padStart(4, "0")}`;

        await FeeInvoice.create({
          schoolId: ctx.schoolId,
          invoiceNo,
          studentId: st._id,
          studentCode: st.studentId,
          studentName: st.name,
          className: st.className,
          section: st.section,
          month,
          session: st.session || "2026",
          items,
          subtotal,
          waiverAmount,
          totalPayable,
          paidAmount: 0,
          dueAmount: totalPayable,
          status: "UNPAID",
          dueDate: dueDate || new Date().toISOString().slice(0, 10),
        });
        createdCount += 1;
      }

      return NextResponse.json({ createdCount }, { status: 201 });
    }

    if (body.action === "collect_payment") {
      const { invoiceId, amount, paymentMethod, transactionId } = body;
      const invoice = await FeeInvoice.findOne({ _id: invoiceId, schoolId: ctx.schoolId });
      if (!invoice) {
        return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
      }

      const payAmt = Math.min(invoice.dueAmount, Math.max(1, Number(amount || invoice.dueAmount)));
      invoice.paidAmount += payAmt;
      invoice.dueAmount = Math.max(0, invoice.totalPayable - invoice.paidAmount);
      invoice.status = invoice.dueAmount === 0 ? "PAID" : "PARTIAL";
      invoice.paymentMethod = paymentMethod || "CASH";
      invoice.transactionId = transactionId || "";
      invoice.receiptNo =
        invoice.receiptNo || `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
      invoice.paidAt = new Date();
      invoice.collectedBy = ctx.user.name;
      await invoice.save();

      await LedgerEntry.create({
        schoolId: ctx.schoolId,
        type: "INCOME",
        category: "Student Fee Collection",
        title: `${invoice.studentName} (${invoice.month}) - ${invoice.receiptNo}`,
        amount: payAmt,
        date: new Date().toISOString().slice(0, 10),
        paymentMethod: invoice.paymentMethod,
        referenceNo: invoice.receiptNo,
        recordedBy: ctx.user.name,
      });

      return NextResponse.json({ invoice });
    }

    if (body.action === "add_ledger") {
      const entry = await LedgerEntry.create({
        schoolId: ctx.schoolId,
        type: body.type || "EXPENSE",
        category: body.category || "General",
        title: body.title,
        amount: Number(body.amount),
        date: body.date || new Date().toISOString().slice(0, 10),
        paymentMethod: body.paymentMethod || "CASH",
        referenceNo: body.referenceNo || "",
        recordedBy: ctx.user.name,
      });
      return NextResponse.json({ entry }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Fees POST error:", err);
    return NextResponse.json({ error: "Failed to process fee action" }, { status: 500 });
  }
}
