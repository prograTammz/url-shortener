import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  const slug = params.slug;
  const url = await redis.get(`u:${slug}`);

  if (!url) {
    return new NextResponse("Not found", { status: 404 });
  }

  // This line makes the browser actually navigate
  return NextResponse.redirect(url, 301);
}
