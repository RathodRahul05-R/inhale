/**
 * Product photos the owner uploads. Server only.
 * Files live in data/uploads/products (next to store.json) and are served by /media/products/[file].
 * When Supabase is connected, swap these three functions for Supabase Storage calls.
 */
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { DATA_DIR } from "./paths";

const DIR = path.join(DATA_DIR, "uploads", "products");
export const MEDIA_PREFIX = "/media/products/";
export const MAX_IMAGES = 6;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const TYPES = {
  webp: { mime: "image/webp", test: (b: Buffer) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
  jpg: { mime: "image/jpeg", test: (b: Buffer) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  png: { mime: "image/png", test: (b: Buffer) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
} as const;
type Ext = keyof typeof TYPES;

/** a stored file name: uuid + known extension, nothing else, so paths can't escape the folder */
const SAFE_NAME = /^[0-9a-f-]{36}\.(webp|jpg|png)$/;

export const isOurImage = (url: string) => url.startsWith(MEDIA_PREFIX) && SAFE_NAME.test(url.slice(MEDIA_PREFIX.length));

/** checks the file's real bytes, not just its name, then saves it. Returns its public URL. */
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error("too-big");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = (Object.keys(TYPES) as Ext[]).find((k) => TYPES[k].test(bytes));
  if (!ext) throw new Error("not-image");
  await fs.mkdir(DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await fs.writeFile(path.join(DIR, name), bytes);
  return MEDIA_PREFIX + name;
}

export async function removeImages(urls: string[]) {
  await Promise.all(
    urls.filter(isOurImage).map((u) => fs.rm(path.join(DIR, u.slice(MEDIA_PREFIX.length)), { force: true })),
  );
}

export async function readImage(name: string): Promise<{ bytes: Buffer; mime: string } | null> {
  if (!SAFE_NAME.test(name)) return null;
  try {
    const bytes = await fs.readFile(path.join(DIR, name));
    return { bytes, mime: TYPES[name.split(".").pop() as Ext].mime };
  } catch {
    return null;
  }
}
