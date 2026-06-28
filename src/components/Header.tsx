"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";

interface HeaderProps {
  lastUpdated: string | null;
  onRefresh: () => void;
  loading: boolean;
}

export function Header({ lastUpdated, onRefresh, loading }: HeaderProps) {
  const formattedTime = lastUpdated
    ? new Date(lastUpdated).toLocaleString("ko-KR", {
        dateStyle: "medium",
        timeStyle: "medium",
      })
    : "-";

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-3 border-b border-card-border bg-background/90 backdrop-blur">
      <div className="flex items-center gap-3">
        <Image src="/shabbytale-logo.png" alt="샤비테일" width={90} height={28} priority />
        <span className="text-sm text-muted">운영 대시보드 by chun</span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-muted hidden sm:inline">마지막 업데이트: {formattedTime}</span>
        <Button onClick={onRefresh} disabled={loading}>
          {loading ? "불러오는 중..." : "새로고침"}
        </Button>
      </div>
    </header>
  );
}
