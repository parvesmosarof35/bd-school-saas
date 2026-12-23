"use client";

import { useState } from "react";
import { Upload, Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  folder: string;
  label?: string;
  currentUrl?: string;
  onUploaded: (url: string) => void;
}

export function CloudinaryUpload({ folder, label = "Upload Photo", currentUrl, onUploaded }: Props) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onUploaded(data.url);
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 w-fit">
        {uploading ? <Loader2 className="h-4 w-4 animate-spin text-teal-600" /> : <Upload className="h-4 w-4 text-teal-600" />}
        <span>{uploading ? "Uploading to Cloudinary..." : label}</span>
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </label>
      {currentUrl && (
        <div className="flex items-center gap-2 text-xs text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <a href={currentUrl} target="_blank" rel="noreferrer" className="underline truncate max-w-[220px]">
            Uploaded image ready
          </a>
        </div>
      )}
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}
