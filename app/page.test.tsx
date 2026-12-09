import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import Home from "@/app/page";

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }),
}));

afterEach(() => vi.unstubAllGlobals());

test("처음 화면은 로고와 URL 입력, 변환 버튼만 보여준다", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1, name: "FEED-ME" })).toBeInTheDocument();
  expect(screen.getByLabelText("웹 페이지 URL")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "변환" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
});

test("빈 URL로 변환하면 오류가 나오고, 변환 결과는 제목·저자와 함께 보인다", async () => {
  const user = userEvent.setup();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        url: "https://example.com/a",
        title: "글 제목",
        author: "글쓴이",
        markdown: "첫 문단\n\n- 항목",
      }),
    ),
  );
  render(<Home />);

  await user.click(screen.getByRole("button", { name: "변환" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("URL을 입력해 주세요.");

  await user.type(screen.getByLabelText("웹 페이지 URL"), "example.com/a");
  await user.click(screen.getByRole("button", { name: "변환" }));
  expect(await screen.findByRole("heading", { name: "글 제목" })).toBeInTheDocument();
  expect(screen.getByText("글쓴이")).toBeInTheDocument();
  expect(screen.getByRole("listitem")).toHaveTextContent("항목");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "지우기" }));
  expect(screen.queryByRole("heading", { name: "글 제목" })).not.toBeInTheDocument();
  expect(screen.getByLabelText("웹 페이지 URL")).toHaveValue("");
});
