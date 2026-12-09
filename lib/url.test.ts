import { expect, test } from "vitest";

import { normalizeUrl } from "@/lib/url";

test("빈 입력과 잘못된 형식은 이유를 담은 오류를 돌려준다", () => {
  expect(normalizeUrl("  ")).toMatchObject({ ok: false, title: "URL을 입력해 주세요." });
  expect(normalizeUrl("ftp://example.com")).toMatchObject({ ok: false });
  expect(normalizeUrl("not a url")).toMatchObject({ ok: false });
});

test("스킴이 없으면 https://를 붙인다", () => {
  expect(normalizeUrl("example.com/a")).toEqual({ ok: true, url: "https://example.com/a" });
});
