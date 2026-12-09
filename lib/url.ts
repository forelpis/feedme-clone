export type UrlResult =
  | { ok: true; url: string }
  | { ok: false; title: string; description: string };

/** 입력을 http(s) URL로 정규화한다. 스킴이 없으면 https://를 붙인다. */
export function normalizeUrl(input: string): UrlResult {
  const raw = input.trim();
  if (!raw) {
    return {
      ok: false,
      title: "URL을 입력해 주세요.",
      description: "변환할 웹 페이지 주소를 붙여넣으세요.",
    };
  }
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) {
      throw new Error("invalid");
    }
    return { ok: true, url: url.href };
  } catch {
    return {
      ok: false,
      title: "올바른 URL이 아닙니다.",
      description: "예: https://example.com/article 형식으로 입력해 주세요.",
    };
  }
}
