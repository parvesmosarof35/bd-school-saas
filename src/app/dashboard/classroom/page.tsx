"use client";

import { useEffect, useState, useCallback } from "react";
import {
  BookOpen,
  FileText,
  MessageSquare,
  CalendarOff,
  Plus,
  Send,
  CheckCircle2,
  ExternalLink,
  X,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useApp } from "@/components/AppProvider";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";

interface ClassOption {
  _id: string;
  name: string;
  sections: string[];
}

interface HomeworkItem {
  _id: string;
  classId: string;
  className: string;
  section: string;
  subjectName: string;
  title: string;
  description: string;
  attachmentUrl?: string;
  dueDate: string;
  teacherName: string;
  submissions: Array<{
    _id: string;
    studentCode: string;
    studentName: string;
    note: string;
    attachmentUrl?: string;
    status: "SUBMITTED" | "CHECKED";
    teacherFeedback?: string;
  }>;
}

interface MaterialItem {
  _id: string;
  className: string;
  subjectName: string;
  title: string;
  materialType: string;
  description: string;
  fileUrl?: string;
  uploadedBy: string;
}

interface LeaveItem {
  _id: string;
  studentCode: string;
  studentName: string;
  className: string;
  section: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedBy?: string;
}

interface DiscussionItem {
  _id: string;
  className: string;
  subjectName?: string;
  authorName: string;
  authorRole: string;
  topic: string;
  message: string;
  attachmentUrl?: string;
  replies: Array<{
    _id?: string;
    authorName: string;
    authorRole: string;
    message: string;
  }>;
}

export default function ClassroomCollaborationPage() {
  const { apiFetch, activeSchoolId, user } = useApp();
  const [tab, setTab] = useState<"homework" | "materials" | "discuss" | "leaves">("homework");
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [messages, setMessages] = useState<DiscussionItem[]>([]);

  const isStaff = user && ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"].includes(user.role);

  const [hwForm, setHwForm] = useState({
    classId: "",
    section: "Science-A",
    subjectName: "Mathematics",
    title: "",
    description: "",
    dueDate: new Date().toISOString().slice(0, 10),
    attachmentUrl: "",
  });

  const [submitHw, setSubmitHw] = useState<HomeworkItem | null>(null);
  const [subForm, setSubForm] = useState({ note: "", attachmentUrl: "" });

  const [matForm, setMatForm] = useState({
    classId: "",
    subjectName: "Physics",
    title: "",
    materialType: "LECTURE_NOTE",
    description: "",
    fileUrl: "",
  });

  const [msgForm, setMsgForm] = useState({
    classId: "",
    subjectName: "",
    topic: "",
    message: "",
    attachmentUrl: "",
  });
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const [leaveForm, setLeaveForm] = useState({
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  const load = useCallback(async () => {
    const res = await apiFetch("/api/classroom");
    const d = await res.json();
    setClasses(d.classes || []);
    setHomeworks(d.homeworks || []);
    setMaterials(d.materials || []);
    setLeaves(d.leaveRequests || []);
    setMessages(d.messages || []);
    if (d.classes?.[0]?._id) {
      setHwForm((p) => (p.classId ? p : { ...p, classId: d.classes[0]._id }));
      setMatForm((p) => (p.classId ? p : { ...p, classId: d.classes[0]._id }));
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load, activeSchoolId]);

  const postHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_homework", ...hwForm }),
    });
    if (res.ok) {
      setHwForm((p) => ({ ...p, title: "", description: "", attachmentUrl: "" }));
      load();
    }
  };

  const submitStudentHw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitHw) return;
    const res = await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submit_homework",
        homeworkId: submitHw._id,
        ...subForm,
      }),
    });
    if (res.ok) {
      setSubmitHw(null);
      setSubForm({ note: "", attachmentUrl: "" });
      load();
    }
  };

  const checkSubmission = async (homeworkId: string, submissionId: string) => {
    await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "check_submission",
        homeworkId,
        submissionId,
        teacherFeedback: "Checked & Approved",
      }),
    });
    load();
  };

  const postMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_material", ...matForm }),
    });
    if (res.ok) {
      setMatForm((p) => ({ ...p, title: "", description: "", fileUrl: "" }));
      load();
    }
  };

  const postDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_message", ...msgForm }),
    });
    if (res.ok) {
      setMsgForm({ classId: "", subjectName: "", topic: "", message: "", attachmentUrl: "" });
      load();
    }
  };

  const sendReply = async (messageId: string) => {
    const txt = replyText[messageId]?.trim();
    if (!txt) return;
    await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reply_message", messageId, reply: txt }),
    });
    setReplyText((p) => ({ ...p, [messageId]: "" }));
    load();
  };

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "request_leave", ...leaveForm }),
    });
    if (res.ok) {
      setLeaveForm((p) => ({ ...p, reason: "" }));
      load();
    }
  };

  const reviewLeave = async (leaveId: string, status: "APPROVED" | "REJECTED") => {
    await apiFetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review_leave", leaveId, status }),
    });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Daily Classroom & Collaboration Hub
            </h1>
            <p className="text-xs text-slate-500">
              Daily homework, study materials, teacher–student–parent discussions, and leave requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1 text-xs font-bold">
            {[
              { id: "homework", label: "Homework", icon: BookOpen },
              { id: "materials", label: "Study Notes", icon: FileText },
              { id: "discuss", label: "Class Collaboration", icon: MessageSquare },
              { id: "leaves", label: "Leave Requests", icon: CalendarOff },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition ${
                  tab === t.id ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Homework & Submissions */}
        {tab === "homework" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {isStaff && (
              <form
                onSubmit={postHomework}
                className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
              >
                <h2 className="text-sm font-extrabold flex items-center gap-2">
                  <Plus className="h-4 w-4 text-teal-700" /> Assign Daily Homework
                </h2>
                <select
                  value={hwForm.classId}
                  onChange={(e) => setHwForm({ ...hwForm, classId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Subject (e.g. Mathematics)"
                  value={hwForm.subjectName}
                  onChange={(e) => setHwForm({ ...hwForm, subjectName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Homework Title*"
                  value={hwForm.title}
                  onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Instructions / Exercise numbers..."
                  value={hwForm.description}
                  onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={hwForm.dueDate}
                  onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <CloudinaryUpload
                  folder="homework"
                  label="Attach Worksheet Image"
                  currentUrl={hwForm.attachmentUrl}
                  onUploaded={(url) => setHwForm((p) => ({ ...p, attachmentUrl: url }))}
                />
                <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white hover:bg-teal-800">
                  Publish Homework
                </button>
              </form>
            )}

            <div className={`${isStaff ? "lg:col-span-8" : "lg:col-span-12"} space-y-4`}>
              {homeworks.map((hw) => (
                <div key={hw._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                        {hw.className} • {hw.subjectName}
                      </span>
                      <span className="text-xs text-slate-500">By {hw.teacherName}</span>
                    </div>
                    <span className="text-xs font-bold text-rose-600">Due: {hw.dueDate}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{hw.title}</h3>
                  <p className="text-xs text-slate-600">{hw.description}</p>
                  {hw.attachmentUrl && (
                    <a
                      href={hw.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 underline"
                    >
                      View Attachment <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Submissions: {hw.submissions?.length || 0}
                    </span>
                    <button
                      onClick={() => setSubmitHw(hw)}
                      className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                    >
                      Submit Homework
                    </button>
                  </div>

                  {hw.submissions?.length > 0 && (
                    <div className="space-y-2 bg-slate-50 rounded-xl p-3 text-xs">
                      {hw.submissions.map((sub) => (
                        <div key={sub._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 last:border-0 pb-2 last:pb-0">
                          <div>
                            <p className="font-bold text-slate-900">
                              {sub.studentName} ({sub.studentCode})
                            </p>
                            <p className="text-slate-600">{sub.note}</p>
                            {sub.attachmentUrl && (
                              <a
                                href={sub.attachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-teal-700 underline text-[11px]"
                              >
                                Submitted File
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                sub.status === "CHECKED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {sub.status}
                            </span>
                            {isStaff && sub.status !== "CHECKED" && (
                              <button
                                onClick={() => checkSubmission(hw._id, sub._id)}
                                className="rounded-lg bg-teal-700 px-2.5 py-1 text-[10px] font-bold text-white"
                              >
                                Mark Checked
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Study Materials */}
        {tab === "materials" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {isStaff && (
              <form
                onSubmit={postMaterial}
                className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
              >
                <h2 className="text-sm font-extrabold">Upload Lecture Note / Syllabus</h2>
                <select
                  value={matForm.classId}
                  onChange={(e) => setMatForm({ ...matForm, classId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Subject"
                  value={matForm.subjectName}
                  onChange={(e) => setMatForm({ ...matForm, subjectName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Material Title*"
                  value={matForm.title}
                  onChange={(e) => setMatForm({ ...matForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={matForm.materialType}
                  onChange={(e) => setMatForm({ ...matForm, materialType: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="LECTURE_NOTE">Lecture Note</option>
                  <option value="SYLLABUS">Syllabus</option>
                  <option value="WORKSHEET">Practice Worksheet</option>
                  <option value="VIDEO_LINK">Video Link</option>
                </select>
                <textarea
                  rows={2}
                  placeholder="Summary..."
                  value={matForm.description}
                  onChange={(e) => setMatForm({ ...matForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <CloudinaryUpload
                  folder="materials"
                  label="Upload File / Sheet (Cloudinary)"
                  currentUrl={matForm.fileUrl}
                  onUploaded={(url) => setMatForm((p) => ({ ...p, fileUrl: url }))}
                />
                <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white">
                  Share Material
                </button>
              </form>
            )}

            <div className={`${isStaff ? "lg:col-span-8" : "lg:col-span-12"} grid gap-4 sm:grid-cols-2`}>
              {materials.map((m) => (
                <div key={m._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                  <div className="flex justify-between text-[11px]">
                    <span className="rounded bg-indigo-50 px-2 py-0.5 font-bold text-indigo-800">
                      {m.materialType}
                    </span>
                    <span className="text-slate-500">
                      {m.className} • {m.subjectName}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">{m.title}</h3>
                  <p className="text-xs text-slate-600">{m.description}</p>
                  <div className="pt-2 flex justify-between items-center text-xs">
                    <span className="text-slate-500">By {m.uploadedBy}</span>
                    {m.fileUrl && (
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-teal-700 underline"
                      >
                        Open File ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Class Collaboration & Discussion Threads */}
        {tab === "discuss" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={postDiscussion}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
            >
              <h2 className="text-sm font-extrabold">Start Class Discussion / Q&A</h2>
              <select
                value={msgForm.classId}
                onChange={(e) => setMsgForm({ ...msgForm, classId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Topic Title*"
                value={msgForm.topic}
                onChange={(e) => setMsgForm({ ...msgForm, topic: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={4}
                placeholder="Write a question, announcement, or study tip..."
                value={msgForm.message}
                onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <CloudinaryUpload
                folder="discussions"
                label="Attach Image (Optional)"
                currentUrl={msgForm.attachmentUrl}
                onUploaded={(url) => setMsgForm((p) => ({ ...p, attachmentUrl: url }))}
              />
              <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white">
                Post to Class Feed
              </button>
            </form>

            <div className="lg:col-span-8 space-y-4">
              {messages.map((m) => (
                <div key={m._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900">{m.authorName}</span>
                      <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                        {m.authorRole}
                      </span>
                    </div>
                    <span className="text-slate-500">{m.className}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">{m.topic}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{m.message}</p>
                  {m.attachmentUrl && (
                    <img
                      src={m.attachmentUrl}
                      alt="Attachment"
                      className="max-h-56 rounded-xl border object-cover"
                    />
                  )}

                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    {m.replies?.map((r, i) => (
                      <div key={i} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                        <span className="font-bold text-slate-900">{r.authorName}</span>{" "}
                        <span className="text-[10px] text-teal-700 font-semibold">({r.authorRole})</span>:{" "}
                        <span className="text-slate-700">{r.message}</span>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        placeholder="Write a reply..."
                        value={replyText[m._id] || ""}
                        onChange={(e) =>
                          setReplyText((p) => ({ ...p, [m._id]: e.target.value }))
                        }
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => sendReply(m._id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Send className="h-3.5 w-3.5" /> Reply
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Leave Applications */}
        {tab === "leaves" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={submitLeave}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 h-fit"
            >
              <h2 className="text-sm font-extrabold">Apply for Student Leave</h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={leaveForm.fromDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={leaveForm.toDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Reason for leave (e.g. Fever / Family function)..."
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white">
                Submit Leave Application
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {leaves.map((l) => (
                <div
                  key={l._id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {l.studentName} ({l.studentCode}) • {l.className}
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {l.fromDate} → {l.toDate} • {l.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        l.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : l.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {l.status}
                    </span>
                    {isStaff && l.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => reviewLeave(l._id, "APPROVED")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => reviewLeave(l._id, "REJECTED")}
                          className="rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-600"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Homework Modal */}
        {submitHw && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b mb-4">
                <div>
                  <h2 className="text-base font-bold">Submit Homework</h2>
                  <p className="text-xs text-slate-500">{submitHw.title}</p>
                </div>
                <button onClick={() => setSubmitHw(null)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={submitStudentHw} className="space-y-3">
                <textarea
                  required
                  rows={4}
                  placeholder="Write your answer or notes..."
                  value={subForm.note}
                  onChange={(e) => setSubForm({ ...subForm, note: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <CloudinaryUpload
                  folder="submissions"
                  label="Attach Homework Photo (Optional)"
                  currentUrl={subForm.attachmentUrl}
                  onUploaded={(url) => setSubForm((p) => ({ ...p, attachmentUrl: url }))}
                />
                <button className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white">
                  Submit Assignment
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
