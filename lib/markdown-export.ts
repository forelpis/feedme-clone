export type Article = {
  url: string;
  title: string;
  author: string;
  markdown: string;
};

/** 복사·다운로드·LLM 전달에 공통으로 쓰는 내보내기용 Markdown. */
export function buildExportMarkdown(article: Article): string {
  return [
    `# ${article.title}`,
    "",
    ...(article.author ? [`저자: ${article.author}`] : []),
    `원문: ${article.url}`,
    "",
    article.markdown,
  ].join("\n");
}

/** 페이지 제목을 파일명으로 쓸 수 있게 금지 문자를 `_`로 바꾼다. */
export function toFileName(title: string): string {
  const safe = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim();
  return `${safe || "document"}.md`;
}

/** 프롬프트가 있으면 `프롬프트 + 빈 줄 + Markdown`, 없으면 Markdown만. */
export function buildLlmText(prompt: string, exportMarkdown: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${exportMarkdown}` : exportMarkdown;
}

/** 인코딩된 전체 URL이 이 길이 이하일 때만 `?q=` 미리 채우기를 쓴다. */
export const URL_LIMIT = 8000;

export type Llm = "chatgpt" | "claude";

const LLMS: Record<Llm, { name: string; prefill: string; empty: string }> = {
  chatgpt: {
    name: "ChatGPT",
    prefill: "https://chatgpt.com/?q=",
    empty: "https://chatgpt.com/",
  },
  claude: {
    name: "Claude",
    prefill: "https://claude.ai/new?q=",
    empty: "https://claude.ai/new",
  },
};

export type LlmTarget =
  | { mode: "prefill"; name: string; url: string }
  | { mode: "clipboard"; name: string; url: string };

export function planLlmOpen(llm: Llm, text: string): LlmTarget {
  const { name, prefill, empty } = LLMS[llm];
  const full = prefill + encodeURIComponent(text);
  return full.length <= URL_LIMIT
    ? { mode: "prefill", name, url: full }
    : { mode: "clipboard", name, url: empty };
}
