"use client";

import { ArrowRightIcon, Loader2Icon, XIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export function UrlForm({
  value,
  loading,
  onChange,
  onSubmit,
  onClear,
}: {
  value: string;
  loading: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}) {
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <InputGroup className="h-12 rounded-xl">
        <InputGroupInput
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://example.com/article"
          aria-label="웹 페이지 URL"
          value={value}
          readOnly={loading}
          onChange={(e) => onChange(e.target.value)}
        />
        <InputGroupAddon align="inline-end">
          {value && (
            <InputGroupButton
              type="button"
              size="icon-sm"
              aria-label="지우기"
              onClick={onClear}
            >
              <XIcon />
            </InputGroupButton>
          )}
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            aria-label="변환"
            disabled={loading}
          >
            {loading ? <Loader2Icon className="animate-spin" /> : <ArrowRightIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
