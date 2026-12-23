"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, CreditCard, Printer, Receipt, X } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { formatBDT } from "@/lib/bd-grading";

interface InvoiceItem {
  _id: string;
  invoiceNo: string;
  studentCode: string;
  studentName: string;
  className: string;
  section: string;
  month: string;
  items: Array<{ title: string; amount: number }>;
  subtotal: number;
  waiverAmount: number;
  totalPayable: number;
  paidAmount: number;
  dueAmount: number;
  status: "UNPAID" | "PARTIAL" | "PAID";
  paymentMethod?: string;
  transactionId?: string;
  receiptNo?: string;
  collectedBy?: string;
}

interface LedgerItem {
  _id: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  title: string;
  amount: number;
  date: string;
  paymentMethod: string;
}

interface ClassOption {
  _id: string;
  name: string;
}

export default function FeesPage() {
  const { apiFetch, activeSchoolId, user } = useApp();
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [tab, setTab] = useState<"invoices" | "ledger">("invoices");

  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    classId: "",
    month: "January 2027",
    extraFeeTitle: "Session / Exam Fee",
    extraFeeAmount: "0",
    dueDate: new Date().toISOString().slice(0, 10),
  });

  const [payInvoice, setPayInvoice] = useState<InvoiceItem | null>(null);
  const [payForm, setPayForm] = useState({
    amount: "",
    paymentMethod: "BKASH",
    transactionId: "",
  });

  const [receiptInvoice, setReceiptInvoice] = useState<InvoiceItem | null>(null);

  const [ledgerForm, setLedgerForm] = useState({
    type: "EXPENSE",
    category: "Utility & Maintenance",
    title: "",
    amount: "",
    paymentMethod: "CASH",
  });

  const load = useCallback(async () => {
    const [feeRes, acRes] = await Promise.all([
      apiFetch("/api/fees"),
      apiFetch("/api/academics"),
    ]);
    const feeData = await feeRes.json();
    const acData = await acRes.json();
    setInvoices(feeData.invoices || []);
    setLedger(feeData.ledger || []);
    setClasses(acData.classes || []);
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const generateBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "generate_bulk", ...bulkForm }),
    });
    if (res.ok) {
      setShowBulkModal(false);
      load();
    }
  };

  const collectPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoice) return;
    const res = await apiFetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "collect_payment",
        invoiceId: payInvoice._id,
        amount: Number(payForm.amount || payInvoice.dueAmount),
        paymentMethod: payForm.paymentMethod,
        transactionId: payForm.transactionId,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setPayInvoice(null);
      setReceiptInvoice(d.invoice);
      load();
    }
  };

  const addLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_ledger", ...ledgerForm }),
    });
    if (res.ok) {
      setLedgerForm({ ...ledgerForm, title: "", amount: "" });
      load();
    }
  };

  const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalDue = invoices.reduce((s, i) => s + i.dueAmount, 0);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Fees Collection, bKash/Nagad Receipts & Accounts
            </h1>
            <p className="text-xs text-slate-500">
              Collected: <strong className="text-emerald-700">{formatBDT(totalCollected)}</strong> •
              Total Due: <strong className="text-rose-600">{formatBDT(totalDue)}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
              <button
                onClick={() => setTab("invoices")}
                className={`rounded-lg px-3 py-1.5 ${
                  tab === "invoices" ? "bg-teal-700 text-white" : "text-slate-600"
                }`}
              >
                Student Invoices
              </button>
              <button
                onClick={() => setTab("ledger")}
                className={`rounded-lg px-3 py-1.5 ${
                  tab === "ledger" ? "bg-teal-700 text-white" : "text-slate-600"
                }`}
              >
                Income & Expense Ledger
              </button>
            </div>
            <button
              onClick={() => setShowBulkModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" /> Generate Monthly Fees
            </button>
          </div>
        </div>

        {tab === "invoices" && (
          <>
            {/* Mobile Invoice Cards */}
            <div className="space-y-3 md:hidden no-print">
              {invoices.map((inv) => (
                <div key={inv._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-teal-800">{inv.invoiceNo}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        inv.status === "PAID"
                          ? "bg-emerald-100 text-emerald-800"
                          : inv.status === "PARTIAL"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{inv.studentName}</p>
                    <p className="text-slate-500">
                      {inv.className} • {inv.month}
                    </p>
                  </div>
                  <div className="flex justify-between bg-slate-50 rounded-xl p-2.5">
                    <span>Payable: <strong>{formatBDT(inv.totalPayable)}</strong></span>
                    <span className="text-rose-600 font-bold">Due: {formatBDT(inv.dueAmount)}</span>
                  </div>
                  <div className="flex gap-2">
                    {inv.dueAmount > 0 && (
                      <button
                        onClick={() => {
                          setPayInvoice(inv);
                          setPayForm({
                            amount: String(inv.dueAmount),
                            paymentMethod: "BKASH",
                            transactionId: "",
                          });
                        }}
                        className="flex-1 rounded-xl bg-teal-700 py-2 font-bold text-white"
                      >
                        Collect Fee
                      </button>
                    )}
                    {inv.paidAmount > 0 && (
                      <button
                        onClick={() => setReceiptInvoice(inv)}
                        className="flex-1 rounded-xl border border-slate-300 py-2 font-bold text-slate-700"
                      >
                        Receipt
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm no-print">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Invoice</th>
                  <th className="p-3.5">Student</th>
                  <th className="p-3.5">Month</th>
                  <th className="p-3.5">Payable</th>
                  <th className="p-3.5">Paid / Due</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td className="p-3.5 font-mono font-bold text-teal-800">{inv.invoiceNo}</td>
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900">{inv.studentName}</p>
                      <p className="text-slate-500">
                        {inv.studentCode} • {inv.className}
                      </p>
                    </td>
                    <td className="p-3.5">{inv.month}</td>
                    <td className="p-3.5 font-bold">{formatBDT(inv.totalPayable)}</td>
                    <td className="p-3.5">
                      <span className="text-emerald-700 font-semibold">
                        {formatBDT(inv.paidAmount)}
                      </span>{" "}
                      /{" "}
                      <span className="text-rose-600 font-semibold">
                        {formatBDT(inv.dueAmount)}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : inv.status === "PARTIAL"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      {inv.dueAmount > 0 && (
                        <button
                          onClick={() => {
                            setPayInvoice(inv);
                            setPayForm({
                              amount: String(inv.dueAmount),
                              paymentMethod: "BKASH",
                              transactionId: "",
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          <CreditCard className="h-3.5 w-3.5" /> Collect
                        </button>
                      )}
                      {inv.paidAmount > 0 && (
                        <button
                          onClick={() => setReceiptInvoice(inv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-50"
                        >
                          <Receipt className="h-3.5 w-3.5 text-teal-700" /> Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {tab === "ledger" && (
          <div className="grid gap-6 lg:grid-cols-12 no-print">
            <form
              onSubmit={addLedger}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
            >
              <h2 className="text-sm font-bold text-slate-900">Record Income / Expense</h2>
              <select
                value={ledgerForm.type}
                onChange={(e) => setLedgerForm({ ...ledgerForm, type: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="EXPENSE">Expense (খরচ)</option>
                <option value="INCOME">Income (আয়)</option>
              </select>
              <input
                required
                placeholder="Category (e.g. Salary, Electricity, Grant)"
                value={ledgerForm.category}
                onChange={(e) => setLedgerForm({ ...ledgerForm, category: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Description*"
                value={ledgerForm.title}
                onChange={(e) => setLedgerForm({ ...ledgerForm, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                placeholder="Amount (BDT)*"
                value={ledgerForm.amount}
                onChange={(e) => setLedgerForm({ ...ledgerForm, amount: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white">
                Save Ledger Entry
              </button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ledger.map((l) => (
                    <tr key={l._id}>
                      <td className="p-3.5">{l.date}</td>
                      <td className="p-3.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            l.type === "INCOME"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {l.type}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <p className="font-bold">{l.title}</p>
                        <p className="text-slate-500">{l.category}</p>
                      </td>
                      <td className="p-3.5 text-right font-bold">{formatBDT(l.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Generate Bulk Modal */}
        {showBulkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b mb-4">
                <h2 className="text-base font-bold">Generate Monthly Fee Invoices</h2>
                <button onClick={() => setShowBulkModal(false)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={generateBulk} className="space-y-3">
                <select
                  value={bulkForm.classId}
                  onChange={(e) => setBulkForm({ ...bulkForm, classId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">All Active Classes</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Billing Month (e.g. January 2027)"
                  value={bulkForm.month}
                  onChange={(e) => setBulkForm({ ...bulkForm, month: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Extra Fee Title (Optional)"
                  value={bulkForm.extraFeeTitle}
                  onChange={(e) => setBulkForm({ ...bulkForm, extraFeeTitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Extra Fee Amount (৳)"
                  value={bulkForm.extraFeeAmount}
                  onChange={(e) => setBulkForm({ ...bulkForm, extraFeeAmount: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white">
                  Generate Invoices
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Collect Payment Modal */}
        {payInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b mb-4">
                <div>
                  <h2 className="text-base font-bold">Collect Payment</h2>
                  <p className="text-xs text-slate-500">
                    {payInvoice.studentName} ({payInvoice.invoiceNo})
                  </p>
                </div>
                <button onClick={() => setPayInvoice(null)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={collectPayment} className="space-y-3">
                <input
                  required
                  type="number"
                  max={payInvoice.dueAmount}
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={payForm.paymentMethod}
                  onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="BKASH">bKash (বিকাশ)</option>
                  <option value="NAGAD">Nagad (নগদ)</option>
                  <option value="ROCKET">Rocket</option>
                  <option value="CASH">Cash Counter</option>
                  <option value="BANK">Bank Deposit</option>
                </select>
                <input
                  placeholder="Transaction ID / TrxID (Optional)"
                  value={payForm.transactionId}
                  onChange={(e) => setPayForm({ ...payForm, transactionId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white">
                  Confirm Payment & Print Receipt
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Printable Money Receipt */}
        {receiptInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-4 no-print">
                <span className="text-xs font-bold text-slate-500">Money Receipt (বেতন রসিদ)</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                  <button onClick={() => setReceiptInvoice(null)}>
                    <X className="h-5 w-5 text-slate-500" />
                  </button>
                </div>
              </div>

              <div className="border-2 border-slate-800 rounded-xl p-5 space-y-3 text-xs">
                <div className="text-center border-b border-slate-300 pb-3">
                  <h3 className="text-base font-extrabold uppercase">
                    {user?.schoolName || "Dhaka Model Academy"}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-600">
                    OFFICIAL MONEY RECEIPT • {receiptInvoice.receiptNo || receiptInvoice.invoiceNo}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <p>
                    Student: <strong>{receiptInvoice.studentName}</strong>
                  </p>
                  <p>
                    ID: <strong>{receiptInvoice.studentCode}</strong>
                  </p>
                  <p>
                    Class: <strong>{receiptInvoice.className}</strong>
                  </p>
                  <p>
                    Month: <strong>{receiptInvoice.month}</strong>
                  </p>
                </div>
                <div className="border-t border-b border-slate-200 py-2 space-y-1">
                  {receiptInvoice.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{it.title}</span>
                      <strong>{formatBDT(it.amount)}</strong>
                    </div>
                  ))}
                  {receiptInvoice.waiverAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Scholarship / Waiver</span>
                      <span>-{formatBDT(receiptInvoice.waiverAmount)}</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between font-bold text-sm">
                  <span>Paid ({receiptInvoice.paymentMethod || "CASH"})</span>
                  <span className="text-teal-800">{formatBDT(receiptInvoice.paidAmount)}</span>
                </div>
                {receiptInvoice.dueAmount > 0 && (
                  <div className="flex justify-between text-rose-600 font-semibold">
                    <span>Remaining Due</span>
                    <span>{formatBDT(receiptInvoice.dueAmount)}</span>
                  </div>
                )}
                <p className="pt-3 text-[10px] text-slate-500 text-center">
                  Collected by {receiptInvoice.collectedBy || "Accounts Office"} • Computer
                  generated receipt
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
