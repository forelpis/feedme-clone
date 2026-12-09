"use client";

import { useRef, useState } from "react";
import { CircleAlertIcon, LinkIcon, UserIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import type { Article } from "@/lib/markdown-export";
import { normalizeUrl } from "@/lib/url";

import { ExportToolbar, type PromptState } from "./export-toolbar";
import { MarkdownView } from "./markdown-view";
import { ResultSkeleton } from "./result-skeleton";
import { ThemeToggle } from "./theme-toggle";
import { UrlForm } from "./url-form";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; article: Article }
  | { kind: "error"; title: string; description: string };

export function Converter() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // 프롬프트 선택은 새 변환과 지우기에도 유지한다. 저장하지 않으므로 새로고침하면 사라진다.
  const [prompt, setPrompt] = useState<PromptState>({ choice: null, custom: "" });
  const abortRef = useRef<AbortController>(null);

  function clear() {
    abortRef.current?.abort();
    setUrl("");
    setStatus({ kind: "idle" });
  }

  async function convert() {
    const parsed = normalizeUrl(url);
    if (!parsed.ok) {
      abortRef.current?.abort();
      setStatus({ kind: "error", title: parsed.title, description: parsed.description });
      return;
    }
    setUrl(parsed.url);
    setStatus({ kind: "loading" });
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: parsed.url }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: "error", title: data.title, description: data.description });
        return;
      }
      setStatus({ kind: "result", article: data as Article });
    } catch {
      if (controller.signal.aborted) return;
      setStatus({
        kind: "error",
        title: "변환하지 못했습니다.",
        description: "네트워크 상태를 확인하고 다시 시도해 주세요.",
      });
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="-mb-3 flex justify-end">
        <ThemeToggle />
      </div>
      <header className="flex flex-col gap-1.5">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          FEED-ME
        </h1>
        <p className="text-lg text-muted-foreground">어떤 URL이든, Markdown으로.</p>
      </header>

      <UrlForm
        value={url}
        loading={status.kind === "loading"}
        onChange={setUrl}
        onSubmit={convert}
        onClear={clear}
      />

      {status.kind === "error" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>{status.title}</AlertTitle>
          <AlertDescription>{status.description}</AlertDescription>
        </Alert>
      )}

      {status.kind === "loading" && <ResultSkeleton />}

      {status.kind === "result" && (
        <div className="flex flex-col gap-5">
          <Separator />
          <header className="flex flex-col gap-2 border-b pb-5">
            <h2 className="text-2xl leading-snug font-semibold wrap-anywhere sm:text-3xl">
              {status.article.title}
            </h2>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {status.article.author && (
                <span className="inline-flex items-center gap-1.5">
                  <UserIcon className="size-3.5" />
                  {status.article.author}
                </span>
              )}
              <a
                href={status.article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 items-center gap-1.5 hover:text-foreground"
              >
                <LinkIcon className="size-3.5 shrink-0" />
                <span className="truncate">
                  {safeDecode(status.article.url).replace(/^https?:\/\//, "")}
                </span>
              </a>
            </div>
          </header>
          <ExportToolbar
            article={status.article}
            prompt={prompt}
            onPromptChange={setPrompt}
          />
          <MarkdownView markdown={status.article.markdown} />
        </div>
      )}
    </div>
  );
}

function safeDecode(url: string) {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}
