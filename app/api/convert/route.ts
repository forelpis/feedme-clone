import { ExtractError, extractArticle } from "@/lib/extract-article";
import { normalizeUrl } from "@/lib/url";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    url?: unknown;
  } | null;
  const parsed = normalizeUrl(typeof body?.url === "string" ? body.url : "");
  if (!parsed.ok) {
    return Response.json(
      { title: parsed.title, description: parsed.description },
      { status: 400 },
    );
  }
  try {
    return Response.json(await extractArticle(parsed.url));
  } catch (error) {
    if (error instanceof ExtractError) {
      return Response.json(
        { title: error.title, description: error.description },
        { status: error.status },
      );
    }
    throw error;
  }
}
