"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import Spinner from "@/components/ui/Spinner";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Direct (unsigned) upload to Cloudinary. The file is sent straight from the
 * browser to Cloudinary using an unsigned upload preset, and the resulting
 * hosted URL (secure_url) is handed back to be stored in the product.
 * No API secret is ever exposed to the client.
 */
export default function ImageUploader({
  onUploaded,
}: {
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const configured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

  const uploadOne = async (file: File): Promise<string | null> => {
    const form = new FormData();
    form.append("file", file);
    form.append("upload_preset", UPLOAD_PRESET as string);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: form }
    );
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j?.error?.message ?? "Upload failed");
    }
    const data = await res.json();
    return data.secure_url ?? null;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    if (!configured) {
      setError(
        "Image upload isn't configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local."
      );
      return;
    }

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setError(`"${file.name}" is not an image.`);
          continue;
        }
        if (file.size > MAX_BYTES) {
          setError(`"${file.name}" is larger than 5 MB.`);
          continue;
        }
        const url = await uploadOne(file);
        if (url) onUploaded(url);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-cream/50 px-4 py-8 text-center transition-colors hover:border-forest hover:bg-forest/5 disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Spinner size={22} className="text-forest" />
            <span className="text-sm font-medium text-ink">Uploading…</span>
          </>
        ) : (
          <>
            <UploadCloud className="h-7 w-7 text-forest" />
            <span className="text-sm font-medium text-ink">
              Click to upload images
            </span>
            <span className="text-xs text-muted">
              PNG, JPG, WEBP up to 5 MB · multiple allowed
            </span>
          </>
        )}
      </button>

      {!configured && (
        <p className="mt-2 text-xs text-amber">
          ⚠ Cloudinary not configured — see README. You can still paste image
          URLs below.
        </p>
      )}
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
