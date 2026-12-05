"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function ProfilePhotoPanel({ user, busy, onUpload, onRemove }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const upload = async () => {
    if (!file) return;
    const uploaded = await onUpload(file);
    if (!uploaded) return;
    setFile(null);
    setPreview("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <section className="grid gap-5 rounded-2xl border bg-white p-6 sm:grid-cols-[120px_1fr]">
      <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-slate-100 text-3xl">
        {preview || user.profile?.secureUrl ? (
          <Image src={preview || user.profile.secureUrl} alt="Profile photo" width={96} height={96} className="h-24 w-24 object-cover" unoptimized={Boolean(preview)} />
        ) : (user.userName || "U").slice(0, 1).toUpperCase()}
      </div>
      <div className="space-y-3">
        <h2 className="font-semibold">Profile photo</h2>
        <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={chooseFile} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => inputRef.current?.click()}>Choose photo</button>
          <button type="button" className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-50" disabled={!file || busy} onClick={upload}>{busy ? "Uploading…" : "Upload photo"}</button>
          {user.profile?.secureUrl && <button type="button" className="rounded-lg border px-3 py-2 text-sm" disabled={busy} onClick={onRemove}>Remove photo</button>}
        </div>
      </div>
    </section>
  );
}
