import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";
import { isAdminAuthorized } from "@/lib/admin-auth";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workersEnv = env as unknown as {
    MEDIA?: {
      put: (
        key: string,
        value: ArrayBuffer,
        options?: { httpMetadata?: { contentType?: string } }
      ) => Promise<void>;
    };
  };

  if (!workersEnv?.MEDIA) {
    return NextResponse.json(
      {
        error:
          "Cloudflare R2 is not enabled yet. Enable R2 in the Cloudflare Dashboard, create bucket 'hari-vastra-media', and bind MEDIA in cloudflare.config.ts. Until then, paste an image URL or choose a built-in photo.",
      },
      { status: 503 }
    );
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, or SVG images are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const key = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const buffer = await file.arrayBuffer();

  await workersEnv.MEDIA.put(key, buffer, {
    httpMetadata: { contentType: file.type },
  });

  return NextResponse.json({ url: `/api/media/${key}`, key });
}
