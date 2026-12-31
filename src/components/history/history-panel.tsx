import { ArrowUpRight, Clock, Download, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/shared/copy-button";
import { EmptyState } from "@/components/shared/empty-state";
import { downloadTextAsPdf } from "@/lib/pdf";
import type { HistoryItem } from "@/lib/types";

interface HistoryPanelProps {
  items: HistoryItem[];
  onLoad: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function HistoryPanel({
  items,
  onLoad,
  onDelete,
  onClearAll,
}: HistoryPanelProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="No recent cover letters"
        description="Your last 8 generated cover letters are saved locally in Chrome so you can revisit, copy, or export them anytime."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-0.5">
        <p className="text-xs text-muted-foreground">
          {items.length} recent {items.length === 1 ? "letter" : "letters"}{" "}
          stored locally
        </p>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="gap-1 text-muted-foreground hover:text-destructive"
          onClick={onClearAll}
        >
          <Trash2 className="size-3" />
          Clear All
        </Button>
      </div>

      {items.map((item) => {
        const wordCount = item.content.trim()
          ? item.content.trim().split(/\s+/).length
          : 0;

        return (
          <Card key={item.id} size="sm">
            <CardHeader className="pb-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <CardTitle className="truncate text-xs">
                    {item.sourceTitle || item.jobSnippet}
                  </CardTitle>
                  <CardDescription className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                    <Badge variant="secondary" className="capitalize">
                      {item.tone}
                    </Badge>
                    <span>{wordCount} words</span>
                    <span>·</span>
                    <span>{formatRelativeTime(item.createdAt)}</span>
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(item.id)}
                  aria-label="Delete history item"
                  title="Delete"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <p className="line-clamp-3 whitespace-pre-wrap rounded-lg bg-muted/40 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                {item.content}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="default"
                  size="xs"
                  className="gap-1"
                  onClick={() => onLoad(item)}
                >
                  <ArrowUpRight className="size-3" />
                  Open in Editor
                </Button>
                <CopyButton text={item.content} size="xs" />
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="gap-1"
                  onClick={() =>
                    downloadTextAsPdf(item.content, "cover-letter.pdf")
                  }
                >
                  <Download className="size-3" />
                  PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
