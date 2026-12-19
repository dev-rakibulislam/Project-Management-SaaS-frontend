"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopyableIdProps {
  id?: string | null;
  length?: number;
}

export function CopyableId({ id, length = 8 }: CopyableIdProps) {
  const [copied, setCopied] = useState(false);

  if (!id) return <span>—</span>;

  const shortId = id.length > length ? `${id.slice(0, length)}...` : id;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-sm" title={id}>
        {shortId}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        className="h-6 w-6 text-muted-foreground hover:text-foreground"
        title="Copy full ID"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}
