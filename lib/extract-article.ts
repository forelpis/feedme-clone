import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import type { Article } from "@/lib/markdown-export";

const FETCH_TIMEOUT_MS = 15_000;

export class ExtractError extends Error {
  constructor(
    public title: string,
    public description: string,
    public status = 422,
  ) {
    super(title);
  }
}

export async function extractArticle(url: string): Promise<Article> {
  let html: string;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      redirect: "follow",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; FeedMeBot/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) {
      throw new ExtractError(
        "페이지를 가져오지 못했습니다.",
        `서버가 ${res.status} 응답을 돌려주었습니다.`,
        502,
      );
    }
    html = await res.text();
  } catch (error) {
    if (error instanceof ExtractError) throw error;
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new ExtractError(
      "페이지를 가져오지 못했습니다.",
      timedOut
        ? "응답이 15초 안에 오지 않았습니다."
        : "주소를 확인하거나 잠시 뒤에 다시 시도해 주세요.",
      502,
    );
  }

  const { document } = parseHTML(html);
  const result = await Defuddle(document, url, { markdown: true });
  const markdown = (result.content ?? "").trim();
  if (!markdown) {
    throw new ExtractError(
      "본문을 추출하지 못했습니다.",
      "페이지에 읽을 수 있는 본문이 없습니다. 로그인이 필요하거나 JavaScript로 그리는 페이지일 수 있습니다.",
    );
  }
  return {
    url,
    title: (result.title ?? "").trim() || new URL(url).hostname,
    author: (result.author ?? "").trim(),
    markdown,
  };
}
