"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  CopyIcon,
  DownloadIcon,
  MessageSquareIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type Article,
  type Llm,
  buildExportMarkdown,
  buildLlmText,
  planLlmOpen,
  toFileName,
} from "@/lib/markdown-export";

export const CUSTOM_PROMPT = "custom";
const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];

export type PromptState = { choice: string | null; custom: string };

function promptText({ choice, custom }: PromptState) {
  if (choice === CUSTOM_PROMPT) return custom.trim();
  return choice ?? "";
}

function promptLabel({ choice }: PromptState) {
  if (!choice) return "프롬프트 추가하기";
  return `프롬프트: ${choice === CUSTOM_PROMPT ? "직접 입력" : choice}`;
}

export function ExportToolbar({
  article,
  prompt,
  onPromptChange,
}: {
  article: Article;
  prompt: PromptState;
  onPromptChange: (prompt: PromptState) => void;
}) {
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const exportMarkdown = buildExportMarkdown(article);

  async function copy() {
    await navigator.clipboard.writeText(exportMarkdown);
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const href = URL.createObjectURL(
      new Blob([exportMarkdown], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = toFileName(article.title);
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  async function openIn(llm: Llm) {
    const text = buildLlmText(promptText(prompt), exportMarkdown);
    const target = planLlmOpen(llm, text);
    // 팝업 차단을 피하려고 사용자 동작 안에서 먼저 연다.
    window.open(target.url, "_blank", "noopener");
    if (target.mode === "clipboard") {
      await navigator.clipboard.writeText(text);
      toast("본문이 길어 클립보드에 복사했습니다. 붙여넣기 하세요", {
        description: `새 탭의 ${target.name} 입력창에 붙여넣기(Ctrl+V) 하세요.`,
        icon: <ClipboardCheckIcon className="size-4" />,
      });
    }
  }

  return (
    <section aria-label="내보내기" className="flex flex-col gap-3 border-b pb-3">
      <Collapsible className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <CollapsibleTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
              />
            }
          >
            <PlusIcon />
            {promptLabel(prompt)}
            <ChevronRightIcon />
          </CollapsibleTrigger>
          <ButtonGroup>
            <Button type="button" variant="outline" size="sm" onClick={copy}>
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? "복사됨" : "복사하기"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="더 보기"
                  />
                }
              >
                <ChevronDownIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={download}>
                  <DownloadIcon />
                  마크다운 다운로드
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openIn("chatgpt")}>
                  <MessageSquareIcon />
                  ChatGPT에서 열기
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openIn("claude")}>
                  <SparklesIcon />
                  Claude에서 열기
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
        </div>
        <CollapsibleContent className="flex flex-col gap-3">
          <ToggleGroup
            variant="outline"
            spacing={2}
            aria-label="프롬프트"
            className="flex-wrap"
            value={prompt.choice ? [prompt.choice] : []}
            onValueChange={(value) =>
              onPromptChange({ ...prompt, choice: value[0] ?? null })
            }
          >
            {PRESETS.map((preset) => (
              <ToggleGroupItem key={preset} value={preset}>
                {preset}
              </ToggleGroupItem>
            ))}
            <ToggleGroupItem value={CUSTOM_PROMPT}>직접 입력</ToggleGroupItem>
          </ToggleGroup>
          {prompt.choice === CUSTOM_PROMPT && (
            <Input
              autoFocus
              placeholder="예: 핵심 주장 3개와 반론을 정리해줘"
              aria-label="직접 입력 프롬프트"
              value={prompt.custom}
              onChange={(e) =>
                onPromptChange({ ...prompt, custom: e.target.value })
              }
            />
          )}
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
