import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-guard";
import { Notice } from "@/models/Notice";

export async function GET(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req);
    if (error || !ctx) return error!;

    const notices = await Notice.find({ schoolId: ctx.schoolId })
      .sort({ isPinned: -1, createdAt: -1 })
      .lean();
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("Notices GET error:", err);
    return NextResponse.json({ error: "Failed to load notices" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"]);
    if (error || !ctx) return error!;

    const body = await req.json();
    const notice = await Notice.create({
      schoolId: ctx.schoolId,
      title: body.title,
      titleBn: body.titleBn || "",
      category: body.category || "GENERAL",
      body: body.body,
      attachmentUrl: body.attachmentUrl || "",
      isPublic: body.isPublic !== false,
      isPinned: Boolean(body.isPinned),
      publishedBy: ctx.user.name,
      publishDate: body.publishDate || new Date().toISOString().slice(0, 10),
    });

    return NextResponse.json({ notice }, { status: 201 });
  } catch (err) {
    console.error("Notices POST error:", err);
    return NextResponse.json({ error: "Failed to create notice" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { ctx, error } = await requireApiAuth(req, ["SUPER_ADMIN", "SCHOOL_ADMIN"]);
    if (error || !ctx) return error!;

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing notice id" }, { status: 400 });

    await Notice.deleteOne({ _id: id, schoolId: ctx.schoolId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Notices DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 });
  }
}
