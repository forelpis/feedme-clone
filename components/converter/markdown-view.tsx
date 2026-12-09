/* eslint-disable @typescript-eslint/no-unused-vars -- react-markdown의 node prop을 DOM에 넘기지 않으려고 버린다 */
import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

// Markdown 렌더링 영역은 shadcn에 대응 컴포넌트가 없어 직접 스타일을 입힌다.
// 색은 semantic token만 쓴다.
const components: ComponentProps<typeof ReactMarkdown>["components"] = {
  a: ({ node: _node, ...props }) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-muted-foreground underline-offset-4 hover:decoration-foreground"
    />
  ),
  h1: ({ node: _node, ...props }) => (
    <h2 {...props} className="mt-8 mb-3 text-xl font-semibold" />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2 {...props} className="mt-8 mb-3 text-xl font-semibold" />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3 {...props} className="mt-6 mb-2 text-lg font-semibold" />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4 {...props} className="mt-5 mb-2 font-semibold" />
  ),
  p: ({ node: _node, ...props }) => <p {...props} className="mb-4" />,
  ul: ({ node: _node, ...props }) => (
    <ul {...props} className="mb-4 list-disc pl-6" />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol {...props} className="mb-4 list-decimal pl-6" />
  ),
  li: ({ node: _node, ...props }) => <li {...props} className="my-1" />,
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      {...props}
      className="mb-4 border-l-2 border-border pl-4 text-muted-foreground"
    />
  ),
  pre: ({ node: _node, ...props }) => (
    <pre
      {...props}
      className="mb-4 overflow-x-auto rounded-lg bg-muted p-4 text-sm leading-relaxed [&_code]:bg-transparent [&_code]:p-0"
    />
  ),
  code: ({ node: _node, ...props }) => (
    <code
      {...props}
      className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.88em]"
    />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="mb-4 overflow-x-auto">
      <table {...props} className="border-collapse text-sm" />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th
      {...props}
      className="border border-border bg-muted px-3 py-1.5 text-left font-semibold"
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td {...props} className="border border-border px-3 py-1.5 text-left" />
  ),
  img: ({ node: _node, alt, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt ?? ""}
      className="mb-4 h-auto max-w-full rounded-lg"
    />
  ),
};

export function MarkdownView({
  markdown,
  className,
}: {
  markdown: string;
  className?: string;
}) {
  return (
    <article
      data-testid="markdown-view"
      className={cn("text-base leading-7 wrap-anywhere", className)}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
