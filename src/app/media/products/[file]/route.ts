import { readImage } from "@/lib/admin/media";

/** serves an uploaded product photo. Names are random and never reused, so browsers may cache them forever. */
export async function GET(_: Request, ctx: RouteContext<"/media/products/[file]">) {
  const { file } = await ctx.params;
  const img = await readImage(file);
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(img.bytes), {
    headers: {
      "Content-Type": img.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
