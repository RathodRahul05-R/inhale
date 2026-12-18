"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "./ui";

export type Photo = { key: string; kind: "existing"; url: string } | { key: string; kind: "new"; file: Blob; preview: string };

const MAX = 6;
const MAX_SIDE = 1600;
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

/** shrink a photo in the browser before upload: at most 1600px on the long side, saved as WebP (or JPEG where WebP isn't supported) */
async function prepare(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
  const webp = await encode("image/webp");
  if (webp?.type === "image/webp") return webp;
  const jpg = await encode("image/jpeg");
  if (!jpg) throw new Error("encode");
  return jpg;
}

/** the photos, in order, as the server action expects them: a URL keeps a photo, a File adds one */
export function appendPhotos(data: FormData, photos: Photo[]) {
  data.delete("image");
  photos.forEach((p, i) => {
    if (p.kind === "existing") data.append("image", p.url);
    else data.append("image", new File([p.file], `photo-${i + 1}.${p.file.type === "image/webp" ? "webp" : "jpg"}`, { type: p.file.type }));
  });
}

export default function PhotoUploader({ photos, onChange, error }: { photos: Photo[]; onChange: React.Dispatch<React.SetStateAction<Photo[]>>; error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const latest = useRef(photos);
  latest.current = photos;

  // free the in-memory previews when the form closes
  useEffect(
    () => () => latest.current.forEach((p) => p.kind === "new" && URL.revokeObjectURL(p.preview)),
    [],
  );

  async function add(files: FileList | File[]) {
    setNote(null);
    const list = [...files];
    const room = MAX - latest.current.length;
    if (room <= 0) return setNote(`You can add up to ${MAX} photos. Remove one to add another.`);
    const wrong = list.filter((f) => !ACCEPT.includes(f.type));
    const fine = list.filter((f) => ACCEPT.includes(f.type)).slice(0, room);
    if (wrong.length) setNote(`${wrong.map((f) => f.name).join(", ")} ${wrong.length === 1 ? "isn't" : "aren't"} a JPG, PNG or WebP photo.`);
    else if (list.length > room) setNote(`Only ${room} more ${room === 1 ? "photo fits" : "photos fit"}. The rest were left out.`);

    setBusy((b) => b + fine.length);
    for (const f of fine) {
      try {
        const blob = await prepare(f);
        const photo: Photo = { key: crypto.randomUUID(), kind: "new", file: blob, preview: URL.createObjectURL(blob) };
        onChange((prev) => [...prev, photo]);
      } catch {
        setNote(`${f.name} couldn't be read. Try saving it again as JPG.`);
      } finally {
        setBusy((b) => b - 1);
      }
    }
  }

  const move = (i: number, to: number) => {
    const next = [...photos];
    const [p] = next.splice(i, 1);
    next.splice(to, 0, p);
    onChange(next);
  };
  const remove = (i: number) => {
    const p = photos[i];
    if (p.kind === "new") URL.revokeObjectURL(p.preview);
    onChange(photos.filter((_, j) => j !== i));
  };

  const full = photos.length >= MAX;

  return (
    <div>
      {photos.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-3">
          <AnimatePresence initial={false}>
            {photos.map((p, i) => (
              <motion.li
                key={p.key}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                className={`group relative aspect-square overflow-hidden rounded-xl bg-mist ${i === 0 ? "ring-2 ring-mint ring-offset-2" : "ring-1 ring-ink/10"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview or uploaded file */}
                <img src={p.kind === "existing" ? p.url : p.preview} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                {i === 0 && <span className="absolute left-2 top-2 rounded-md bg-ink px-2 py-0.5 text-[11px] font-semibold text-white">Cover</span>}
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                  <span className="flex gap-1">
                    {i > 0 && (
                      <ThumbBtn label={i === 1 ? "Make this the cover photo" : "Move photo left"} onClick={() => move(i, i === 1 ? 0 : i - 1)}>
                        {i === 1 ? <Icon name="star" className="size-3.5" /> : <Icon name="chevron" className="size-3.5 rotate-180" />}
                      </ThumbBtn>
                    )}
                    {i < photos.length - 1 && (
                      <ThumbBtn label="Move photo right" onClick={() => move(i, i + 1)}>
                        <Icon name="chevron" className="size-3.5" />
                      </ThumbBtn>
                    )}
                  </span>
                  <ThumbBtn label="Remove photo" danger onClick={() => remove(i)}>
                    <Icon name="close" className="size-3.5" />
                  </ThumbBtn>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {!full && (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            add(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors duration-200 focus-within:border-mint ${
            drag ? "border-mint bg-mint/[0.06]" : error ? "border-[#c0392b]/50 bg-[#c0392b]/[0.03]" : "border-ink/15 bg-mist/40 hover:border-mint/60 hover:bg-mint/[0.04]"
          }`}
        >
          <span className="grid size-11 place-items-center rounded-xl bg-white text-deep shadow-sm ring-1 ring-ink/[0.06]">
            {busy ? <span className="size-5 animate-spin rounded-full border-2 border-mint border-t-transparent" /> : <Icon name="upload" />}
          </span>
          <span className="mt-3 text-sm font-semibold text-ink">{busy ? "Preparing photos…" : drag ? "Drop to add" : "Upload photos"}</span>
          <span className="mt-0.5 text-xs text-ink-soft">
            Drag them here or click to choose. JPG, PNG or WebP, up to {MAX}. {photos.length ? `${MAX - photos.length} left.` : ""}
          </span>
          <input
            ref={input}
            type="file"
            accept={ACCEPT.join(",")}
            multiple
            className="sr-only"
            onChange={(e) => {
              if (e.target.files) add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      )}

      {(note || error) && <p className="mt-2 text-xs text-[#c0392b]">{note ?? error}</p>}
      {!note && !error && photos.length > 1 && <p className="mt-2 text-xs text-ink-soft">The first photo is the cover. Use the arrows or star to change the order.</p>}
    </div>
  );
}

function ThumbBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid size-7 place-items-center rounded-lg bg-white/95 shadow-sm backdrop-blur transition-colors focus-visible:outline-2 focus-visible:outline-mint ${
        danger ? "text-[#a93226] hover:bg-[#c0392b] hover:text-white" : "text-ink hover:bg-ink hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
