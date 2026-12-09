import { expect, test } from "vitest";

import {
  URL_LIMIT,
  buildExportMarkdown,
  buildLlmText,
  planLlmOpen,
  toFileName,
} from "@/lib/markdown-export";

const article = {
  url: "https://example.com/a",
  title: "제목",
  author: "저자",
  markdown: "본문",
};

test("내보내기용 Markdown은 제목, 저자, 원문, 본문 순서다", () => {
  expect(buildExportMarkdown(article)).toBe(
    "# 제목\n\n저자: 저자\n원문: https://example.com/a\n\n본문",
  );
});

test("저자가 없으면 저자 줄을 넣지 않는다", () => {
  expect(buildExportMarkdown({ ...article, author: "" })).toBe(
    "# 제목\n\n원문: https://example.com/a\n\n본문",
  );
});

test("파일명에 쓸 수 없는 문자는 _로 바뀐다", () => {
  expect(toFileName('a/b:c*d?"e<f>g|h\\i')).toBe("a_b_c_d__e_f_g_h_i.md");
});

test("프롬프트가 있으면 빈 줄을 두고 앞에 붙이고, 비어 있으면 Markdown만 보낸다", () => {
  expect(buildLlmText("요약해줘", "md")).toBe("요약해줘\n\nmd");
  expect(buildLlmText("  ", "md")).toBe("md");
});

test("한도 안이면 ?q= 미리 채우기, 넘으면 빈 대화 + 클립보드", () => {
  const short = planLlmOpen("chatgpt", "안녕");
  expect(short).toMatchObject({ mode: "prefill" });
  expect(short.url).toBe(`https://chatgpt.com/?q=${encodeURIComponent("안녕")}`);

  const long = planLlmOpen("claude", "가".repeat(URL_LIMIT));
  expect(long).toEqual({
    mode: "clipboard",
    name: "Claude",
    url: "https://claude.ai/new",
  });
});
