import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const url = body.url as string | undefined;
  const customSlug = body?.slug as string | undefined;

  if (!url)
    return NextResponse.json({ error: "Missing 'url'" }, { status: 400 });

  let slug = customSlug;
  if (!slug) {
    const id = await redis.incr("global:nextId");
    slug = String(id);
  }

  const key = `u:${slug}`;

  if (customSlug) {
    const exists = await redis.exists(key);
    if (exists)
      return NextResponse.json(
        { error: "Slug already exists" },
        { status: 409 }
      );
  }

  await redis.set(key, url);

  return NextResponse.json({ slug, url });
}
