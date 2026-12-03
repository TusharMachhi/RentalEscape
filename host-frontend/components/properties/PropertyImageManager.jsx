"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, LoaderCircle, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/common/ui.js";

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const maxFileSize = 8 * 1024 * 1024;
const acceptImages = ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif";

function usePreviewUrls(files) {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);
  return urls;
}

function ImagePreview({ src, alt }) {
  return <Image src={src} alt={alt} fill sizes="(max-width: 720px) 90vw, (max-width: 1100px) 45vw, 320px" unoptimized className="image-manager-preview" />;
}

function ExistingImageCard({ image, preview, isRemoved, onReplace, onRemove, onRestore, disabled }) {
  const input = useRef(null);
  return <article className={`managed-image-card${isRemoved ? " image-marked-remove" : ""}`}>
    <div className="managed-image-frame">
      <ImagePreview src={preview || image.secureUrl} alt={preview ? "Replacement image preview" : "Existing property image"} />
      <span className={`image-state-badge${preview ? " image-state-pending" : ""}`}>{isRemoved ? "Will be removed" : preview ? "Replacement preview" : "Uploaded"}</span>
      {preview && <button type="button" className="image-cancel-preview" aria-label="Cancel image replacement" onClick={() => onReplace(null)}><X size={15} /></button>}
    </div>
    <div className="managed-image-actions">
      <input ref={input} type="file" accept={acceptImages} hidden disabled={disabled || isRemoved} onChange={(event) => { onReplace(event.currentTarget.files?.[0] || null); event.currentTarget.value = ""; }} />
      <Button type="button" variant="outline" disabled={disabled || isRemoved} onClick={() => input.current?.click()}>Replace image</Button>
      {isRemoved
        ? <Button type="button" variant="outline" disabled={disabled} onClick={onRestore}><RotateCcw size={14} /> Undo remove</Button>
        : <Button type="button" variant="outline" className="image-remove-button" disabled={disabled} onClick={onRemove}><Trash2 size={14} /> Remove</Button>}
    </div>
  </article>;
}

export default function PropertyImageManager({
  thumbnail,
  images = [],
  newImages = [],
  removedImageIds = [],
  replacements = {},
  pendingThumbnail,
  onThumbnailSelect,
  onThumbnailCancel,
  onAddImages,
  onRemoveNewImage,
  onReplaceImage,
  onRemoveExistingImage,
  onRestoreExistingImage,
  saving = false,
}) {
  const thumbnailInput = useRef(null);
  const galleryInput = useRef(null);
  const [feedback, setFeedback] = useState("");
  const [dragging, setDragging] = useState(false);
  const thumbnailFiles = useMemo(() => pendingThumbnail ? [pendingThumbnail] : [], [pendingThumbnail]);
  const thumbnailPreviews = usePreviewUrls(thumbnailFiles);
  const newImagePreviews = usePreviewUrls(newImages);
  const replacementEntries = useMemo(() => images.map((image) => replacements[image.publicId]).filter(Boolean), [images, replacements]);
  const replacementPreviews = usePreviewUrls(replacementEntries);
  const replacementPreviewById = new Map();
  let previewIndex = 0;
  for (const image of images) if (replacements[image.publicId]) replacementPreviewById.set(image.publicId, replacementPreviews[previewIndex++]);

  const removed = new Set(removedImageIds);
  const activeCount = images.filter((image) => !removed.has(image.publicId)).length + newImages.length;
  const slotsAvailable = Math.max(0, 10 - activeCount);

  function validFiles(fileList, maxCount) {
    const candidates = Array.from(fileList || []);
    const invalidType = candidates.some((file) => !allowedImageTypes.has(file.type));
    const oversized = candidates.some((file) => file.size > maxFileSize);
    const available = Math.min(maxCount, slotsAvailable);
    const valid = candidates.filter((file) => allowedImageTypes.has(file.type) && file.size <= maxFileSize);
    if (invalidType) setFeedback("Choose JPG, PNG, WebP, or AVIF images.");
    else if (oversized) setFeedback("Each image must be 8 MB or smaller.");
    else if (candidates.length > available) setFeedback(`You can add ${available} more image${available === 1 ? "" : "s"}; listings can have up to 10 gallery images.`);
    else setFeedback("");
    if (!invalidType && !oversized) return valid.slice(0, available);
    return [];
  }

  function addFiles(fileList) {
    const accepted = validFiles(fileList, Array.from(fileList || []).length);
    if (accepted.length) onAddImages(accepted);
  }

  function selectThumbnail(file) {
    if (!file) return;
    if (!allowedImageTypes.has(file.type)) return setFeedback("Choose a JPG, PNG, WebP, or AVIF thumbnail.");
    if (file.size > maxFileSize) return setFeedback("The thumbnail must be 8 MB or smaller.");
    setFeedback("");
    onThumbnailSelect(file);
  }

  function selectReplacement(image, file) {
    if (!file) return onReplaceImage(image.publicId, null);
    if (!allowedImageTypes.has(file.type)) return setFeedback("Choose a JPG, PNG, WebP, or AVIF image.");
    if (file.size > maxFileSize) return setFeedback("Each image must be 8 MB or smaller.");
    setFeedback("");
    onReplaceImage(image.publicId, file);
  }

  return <fieldset className="property-image-manager">
    <legend>Photos and images</legend>
    <section className="managed-thumbnail-section" aria-labelledby="thumbnail-heading">
      <div className="image-manager-heading"><div><h2 id="thumbnail-heading">Property thumbnail</h2><p>This is the cover image guests see first.</p></div><span className="image-count">1 thumbnail</span></div>
      <div className="thumbnail-editor">
        <div className="thumbnail-preview-frame">
          {pendingThumbnail && thumbnailPreviews[0]
            ? <ImagePreview src={thumbnailPreviews[0]} alt="New thumbnail preview" />
            : thumbnail?.secureUrl ? <ImagePreview src={thumbnail.secureUrl} alt="Current property thumbnail" /> : <div className="image-placeholder">No thumbnail uploaded</div>}
          {pendingThumbnail && <span className="image-state-badge image-state-pending">New thumbnail preview</span>}
        </div>
        <div className="thumbnail-copy">
          <h3>{pendingThumbnail ? pendingThumbnail.name : "Current thumbnail"}</h3>
          <p>{pendingThumbnail ? "This replacement stays pending until you save your changes." : "Your current thumbnail will be kept unless you choose a replacement."}</p>
          <div className="managed-image-actions">
            <input ref={thumbnailInput} type="file" accept={acceptImages} hidden disabled={saving} onChange={(event) => { selectThumbnail(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
            <Button type="button" variant="outline" disabled={saving} onClick={() => thumbnailInput.current?.click()}><Upload size={14} /> Replace thumbnail</Button>
            {pendingThumbnail && <Button type="button" variant="outline" disabled={saving} onClick={() => { onThumbnailCancel(); setFeedback(""); }}><X size={14} /> Keep existing</Button>}
          </div>
        </div>
      </div>
    </section>

    <section className="managed-gallery-section" aria-labelledby="gallery-heading">
      <div className="image-manager-heading"><div><h2 id="gallery-heading">Property images</h2><p>Replace, remove, or add photos to your listing.</p></div><span className="image-count">{activeCount} of 10 images</span></div>
      <div className="managed-image-grid">
        {images.map((image) => <ExistingImageCard key={image.publicId} image={image} preview={replacementPreviewById.get(image.publicId)} isRemoved={removed.has(image.publicId)} disabled={saving} onReplace={(file) => selectReplacement(image, file)} onRemove={() => { if (window.confirm("Remove this uploaded image when you save your changes?")) onRemoveExistingImage(image.publicId); }} onRestore={() => onRestoreExistingImage(image.publicId)} />)}
        {newImages.map((file, index) => <article className="managed-image-card managed-image-new" key={`${file.name}-${file.lastModified}-${index}`}>
          <div className="managed-image-frame"><ImagePreview src={newImagePreviews[index]} alt={`New property image ${index + 1}`} /><span className="image-state-badge image-state-pending">New image</span></div>
          <div className="managed-image-actions"><span className="image-filename" title={file.name}>{file.name}</span><Button type="button" variant="outline" disabled={saving} onClick={() => onRemoveNewImage(index)}><X size={14} /> Remove</Button></div>
        </article>)}
        {activeCount === 0 && <div className="image-empty-state">Add photos to show guests your space.</div>}
      </div>

      <input ref={galleryInput} type="file" accept={acceptImages} multiple hidden disabled={saving || slotsAvailable === 0} onChange={(event) => { addFiles(event.currentTarget.files); event.currentTarget.value = ""; }} />
      <button type="button" className={`image-dropzone${dragging ? " image-dropzone-active" : ""}`} disabled={saving || slotsAvailable === 0} onClick={() => galleryInput.current?.click()} onDragOver={(event) => { event.preventDefault(); if (slotsAvailable) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); if (slotsAvailable) addFiles(event.dataTransfer.files); }}>
        <ImagePlus size={20} /><span><strong>{slotsAvailable ? "Add new images" : "Image limit reached"}</strong><small>{slotsAvailable ? `Choose or drop up to ${slotsAvailable} more image${slotsAvailable === 1 ? "" : "s"} · 8 MB max each` : "Remove an image to make room"}</small></span>
      </button>
      {feedback && <p className="field-error" role="alert">{feedback}</p>}
      {saving && <p className="image-upload-status" role="status"><LoaderCircle size={15} className="spin" /> Uploading and saving your image changes…</p>}
    </section>
  </fieldset>;
}
