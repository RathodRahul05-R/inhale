/**
 * Where the demo store keeps its files. Server only.
 * Locally: data/ in the project folder. On Vercel the project folder is read-only, so the demo
 * uses /tmp instead: it works, but Vercel clears it from time to time, so data there is temporary.
 * Supabase replaces both once it is connected.
 */
import path from "path";
import os from "os";

export const DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), "inhale-data") : path.join(process.cwd(), "data");
