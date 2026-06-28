import { Button } from "./Button";

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 bg-accent-disabled/40 border border-accent-disabled text-error-text rounded-sm px-4 py-3 text-sm">
      <span>데이터를 불러오는 중 오류가 발생했습니다: {message}</span>
      <Button onClick={onRetry} className="shrink-0">
        다시 시도
      </Button>
    </div>
  );
}
