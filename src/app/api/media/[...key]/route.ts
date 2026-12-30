import { NextRequest, NextResponse } from "next/server";
import { env } from "cloudflare:workers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  const objectKey = key.join("/");

  const workersEnv = env as unknown as {
    MEDIA?: {
      get: (key: string) => Promise<{
        body: ReadableStream;
        httpMetadata?: { contentType?: string };
      } | null>;
    };
  };

  if (!workersEnv?.MEDIA) {
    return NextResponse.json({ error: "Media storage not configured." }, { status: 404 });
  }

  const obj = await workersEnv.MEDIA.get(objectKey);
  if (!obj) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  return new NextResponse(obj.body, {
    headers: {
      "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
