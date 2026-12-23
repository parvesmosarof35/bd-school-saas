import { NextRequest, NextResponse } from "next/server";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";
    const schoolFolder = user.schoolSlug || "general";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const folder = String(formData.get("folder") || "uploads");
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploaded = await uploadImageToCloudinary(buffer, `${schoolFolder}/${folder}`);
      return NextResponse.json(uploaded);
    }

    const { dataUrl, folder } = await req.json();
    if (!dataUrl) {
      return NextResponse.json({ error: "No image data provided" }, { status: 400 });
    }
    const uploaded = await uploadImageToCloudinary(
      dataUrl,
      `${schoolFolder}/${folder || "uploads"}`
    );
    return NextResponse.json(uploaded);
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
